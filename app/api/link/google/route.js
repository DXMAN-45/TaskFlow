
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { randomBytes } from "crypto";

export async function GET() {
    const baseUrl =
        process.env.NEXTAUTH_URL || "http://localhost:3000";

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return NextResponse.redirect(
            new URL("/login", baseUrl)
        );
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
        return NextResponse.redirect(
            new URL("/setting?googleLink=config_error", baseUrl)
        );
    }

    const state = randomBytes(32).toString("hex");

    const callbackUrl = new URL(
        "/api/link/google/callback",
        baseUrl
    ).toString();

    const googleUrl = new URL(
        "https://accounts.google.com/o/oauth2/v2/auth"
    );

    googleUrl.searchParams.set(
        "client_id",
        process.env.GOOGLE_CLIENT_ID
    );
    googleUrl.searchParams.set("redirect_uri", callbackUrl);
    googleUrl.searchParams.set("response_type", "code");
    googleUrl.searchParams.set(
        "scope",
        "openid email profile"
    );
    googleUrl.searchParams.set("state", state);

    const response = NextResponse.redirect(googleUrl);

    response.cookies.set("taskflow_google_link_state", state, {
        httpOnly: true,
        secure: baseUrl.startsWith("https://"),
        sameSite: "lax",
        path: "/api/link/google/callback",
        maxAge: 600,
    });

    return response;
}
