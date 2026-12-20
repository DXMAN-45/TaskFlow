
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getCurrentUser } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { ensureDefaultWorkspace } from "@/lib/workspace";
import { ablyRealtime } from "@/lib/ably-server";;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET() {
  try {
    // 1. Authenticate the user.
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    if (!ObjectId.isValid(user.id)) {
      return NextResponse.json(
        { message: "Invalid user." },
        { status: 400 }
      );
    }

    // 2. Connect to MongoDB.
    const client = await clientPromise;
    const db = client.db("taskflow");

    const userId = new ObjectId(user.id);

    // 3. Ensure the user's workspace setup exists.
    await ensureDefaultWorkspace(db, user.id);

    // 4. Fetch the current active workspace.
    const userDocument = await db.collection("users").findOne({
      _id: userId,
    });

    const workspaceId = userDocument?.activeWorkspaceId;

    if (!workspaceId) {
      return NextResponse.json(
        { message: "No active workspace found." },
        { status: 403 }
      );
    }

    // 5. Verify workspace membership.
    const membership = await db
      .collection("workspaceMembers")
      .findOne({
        workspaceId,
        userId,
      });

    if (!membership) {
      return NextResponse.json(
        { message: "Workspace access denied." },
        { status: 403 }
      );
    }

    // 6. Create a workspace-specific channel.
    const roomName =
  `workspace:${workspaceId.toString()}:global-chat`;


   // 7. Generate a restricted Ably TokenRequest.
const tokenRequest = await ablyRealtime.auth.createTokenRequest({
  clientId: user.id,
  capability: JSON.stringify({
    [roomName]: ["subscribe", "history"],
  }),
});

    return NextResponse.json(tokenRequest);
  } catch (error) {
    console.error("Ably token error:", error);

    return NextResponse.json(
      { message: "Unable to authenticate with Ably." },
      { status: 500 }
    );
  }
}
