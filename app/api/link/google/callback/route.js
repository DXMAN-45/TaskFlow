
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { authOptions } from "@/lib/authOptions";

export async function GET(request) {
    const baseUrl =
        process.env.NEXTAUTH_URL || "http://localhost:3000";

    const settingsUrl = new URL("/setting", baseUrl);

    const callbackUrl = new URL(
        "/api/link/google/callback",
        baseUrl
    ).toString();

    const url = new URL(request.url);

    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");

    const savedState = request.cookies.get(
        "taskflow_google_link_state"
    )?.value;

    const response = (message) => {
        settingsUrl.searchParams.set("googleLink", message);

        const result = NextResponse.redirect(settingsUrl);

        result.cookies.delete("taskflow_google_link_state");

        return result;
    };

    if (!code || !state || !savedState || state !== savedState) {
        return response("invalid_request");
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.id || !ObjectId.isValid(session.user.id)) {
        return response("not_signed_in");
    }

    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return response("config_error");
    }

    try {
        // Exchange authorization code for Google access token.
        const tokenResponse = await fetch(
            "https://oauth2.googleapis.com/token",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    client_id: process.env.GOOGLE_CLIENT_ID,
                    client_secret: process.env.GOOGLE_CLIENT_SECRET,
                    code,
                    grant_type: "authorization_code",
                    redirect_uri: callbackUrl,
                }),
                cache: "no-store",
            }
        );

        if (!tokenResponse.ok) {
            return response("google_error");
        }

        const tokenData = await tokenResponse.json();

        if (!tokenData.access_token) {
            return response("google_error");
        }

        // Retrieve the authenticated Google account.
        const googleResponse = await fetch(
            "https://openidconnect.googleapis.com/v1/userinfo",
            {
                headers: {
                    Authorization: `Bearer ${tokenData.access_token}`,
                },
                cache: "no-store",
            }
        );

        if (!googleResponse.ok) {
            return response("google_error");
        }

        const googleUser = await googleResponse.json();

        if (!googleUser.sub || googleUser.email_verified !== true) {
            return response("google_error");
        }

        const client = await clientPromise;
        const db = client.db("taskflow");
        const users = db.collection("users");

        const googleId = String(googleUser.sub);
        const currentUserId = new ObjectId(session.user.id);

        // Prevent linking a Google account already owned by another user.
        const existingLink = await users.findOne({
            googleId,
            _id: { $ne: currentUserId },
        });

        if (existingLink) {
            return response("already_linked");
        }

        // Only link if this TaskFlow account has no other Google account.
        const updateResult = await users.updateOne(
            {
                _id: currentUserId,
                $or: [
                    { googleId: { $exists: false } },
                    { googleId: null },
                    { googleId },
                ],
            },
            {
                $set: {
                    googleId,
                    googleEmail: googleUser.email || null,
                },
            }
        );

        if (updateResult.matchedCount !== 1) {
            return response("account_conflict");
        }

        return response("success");

    } catch (error) {
        console.error("Google account linking failed:", error);

        return response("google_error");
    }
}
