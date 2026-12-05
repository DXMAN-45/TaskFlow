import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";

import { authOptions } from "@/lib/authOptions";
import clientPromise from "@/lib/mongodb";

export async function PATCH(request) {
  try {
    // Verify logged-in user.
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || !ObjectId.isValid(session.user.id)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Read request body.
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const hasName = Object.prototype.hasOwnProperty.call(body, "name");
    const hasUsername = Object.prototype.hasOwnProperty.call(
      body,
      "username"
    );

    if (!hasName && !hasUsername) {
      return NextResponse.json(
        { error: "No profile changes provided" },
        { status: 400 }
      );
    }

    const updates = {};

    // Validate full name.
    if (hasName) {
      if (typeof body.name !== "string") {
        return NextResponse.json(
          { error: "Please enter a valid name" },
          { status: 400 }
        );
      }

      const name = body.name.trim();

      if (!name || name.length > 80) {
        return NextResponse.json(
          { error: "Name must be between 1 and 80 characters" },
          { status: 400 }
        );
      }

      updates.name = name;
    }

    // Validate username using registration rules.
    if (hasUsername) {
      if (typeof body.username !== "string") {
        return NextResponse.json(
          { error: "Please enter a valid username" },
          { status: 400 }
        );
      }

      const username = body.username.trim().toLowerCase();

      if (!/^[a-z0-9_]{3,20}$/.test(username)) {
        return NextResponse.json(
          {
            error:
              "Username must be 3–20 characters and contain only letters, numbers, and underscores",
          },
          { status: 400 }
        );
      }

      updates.username = username;
    }

    const client = await clientPromise;
    const db = client.db("taskflow");
    const users = db.collection("users");

    const userId = new ObjectId(session.user.id);

    // Make sure the account still exists.
    const currentUser = await users.findOne(
      { _id: userId },
      { projection: { username: 1 } }
    );

    if (!currentUser) {
      return NextResponse.json(
        { error: "User account not found" },
        { status: 404 }
      );
    }

    // Check whether another user already owns this username.
    if (
      updates.username &&
      updates.username !== currentUser.username
    ) {
      const existingUser = await users.findOne({
        username: updates.username,
        _id: { $ne: userId },
      });

      if (existingUser) {
        return NextResponse.json(
          { error: "Username is already taken" },
          { status: 409 }
        );
      }
    }

    updates.updatedAt = new Date();

    // Update only the authenticated user's account.
    await users.updateOne(
      { _id: userId },
      { $set: updates }
    );

    const updatedUser = await users.findOne(
      { _id: userId },
      {
        projection: {
          name: 1,
          username: 1,
          avatarUrl: 1,
          image: 1,
        },
      }
    );

    return NextResponse.json({
      message: "Profile updated successfully",
      user: {
        name: updatedUser.name || updatedUser.username,
        username: updatedUser.username,
        image: updatedUser.avatarUrl || updatedUser.image || null,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        { error: "Username is already taken" },
        { status: 409 }
      );
    }

    console.error("Profile update error:", error);

    return NextResponse.json(
      { error: "Unable to update profile" },
      { status: 500 }
    );
  }
}