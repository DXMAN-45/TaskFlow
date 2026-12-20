
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import clientPromise from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/auth";
import { ensureDefaultWorkspace } from "../../../../../lib/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DB_NAME = "taskflow";
const MAX_MESSAGE_LENGTH = 2000;

// ============================================
// PROJECT ACCESS
// ============================================

async function getDiscussionContext(params) {
  const user = await getCurrentUser();

  if (!user) {
    return {
      error: NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      ),
    };
  }

  const { projectId } = await params;

  if (!ObjectId.isValid(projectId)) {
    return {
      error: NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 }
      ),
    };
  }

  const client = await clientPromise;
  const db = client.db(DB_NAME);

  await ensureDefaultWorkspace(db, user.id);

  const userId = new ObjectId(user.id);

  const userDocument = await db.collection("users").findOne({
    _id: userId,
  });

  if (!userDocument?.activeWorkspaceId) {
    return {
      error: NextResponse.json(
        { message: "Active workspace not found." },
        { status: 403 }
      ),
    };
  }

  const workspaceId = new ObjectId(
    userDocument.activeWorkspaceId
  );

  const workspaceMembership = await db
    .collection("workspaceMembers")
    .findOne({
      workspaceId,
      userId,
    });

  if (!workspaceMembership) {
    return {
      error: NextResponse.json(
        { message: "Workspace access denied." },
        { status: 403 }
      ),
    };
  }

  const project = await db.collection("projects").findOne({
    _id: new ObjectId(projectId),
    workspaceId,
    $or: [
      { ownerId: userId },
      { "members.userId": userId },
    ],
  });

  if (!project) {
    return {
      error: NextResponse.json(
        { message: "Project not found or access denied." },
        { status: 404 }
      ),
    };
  }

  return {
    db,
    user,
    project,
    workspaceId,
  };
}

// ============================================
// GET: FETCH PROJECT MESSAGES
// ============================================


export async function GET(request, { params }) {
  try {
    const context = await getDiscussionContext(params);

    if (context.error) {
      return context.error;
    }

    const { db, project } = context;
    const collection = db.collection("projectMessages");

    const afterId = new URL(request.url).searchParams.get("after");

    let messages;

    if (afterId) {
      // Validate the cursor ID
      if (!/^[0-9a-fA-F]{24}$/.test(afterId)) {
        return NextResponse.json(
          { message: "Invalid discussion cursor." },
          { status: 400 }
        );
      }

      const lastMessage = await collection.findOne({
  _id: new ObjectId(afterId),
  projectId: project._id,
  workspaceId: context.workspaceId,
});

      if (!lastMessage) {
        return NextResponse.json(
          { message: "Discussion cursor not found." },
          { status: 404 }
        );
      }

      // Fetch only messages newer than the cursor
      messages = await collection
        .find({
          projectId: project._id,
          workspaceId: context.workspaceId,
          $or: [
            { createdAt: { $gt: lastMessage.createdAt } },
            {
              createdAt: lastMessage.createdAt,
              _id: { $gt: lastMessage._id },
            },
          ],
        })
        .sort({ createdAt: 1, _id: 1 })
        .limit(100)
        .toArray();
    } else {
      // Initial load: fetch the latest 100 messages
      messages = await collection
        .find({
          projectId: project._id,
          workspaceId: context.workspaceId,
        })
        .sort({ createdAt: -1, _id: -1 })
        .limit(100)
        .toArray();

      messages.reverse();
    }

    const formattedMessages = messages.map((message) => ({
      id: message._id.toString(),
      projectId: message.projectId.toString(),
      senderId: message.senderId.toString(),
      senderName: message.senderName,
      message: message.message,
      createdAt: message.createdAt,
    }));

    return NextResponse.json(
      { messages: formattedMessages },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET project discussion error:", error);

    return NextResponse.json(
      { message: "Unable to fetch project discussion." },
      { status: 500 }
    );
  }
}


// ============================================
// POST: SEND PROJECT MESSAGE
// ============================================

export async function POST(request, { params }) {
  try {
    const context = await getDiscussionContext(params);

    if (context.error) {
      return context.error;
    }

    const { db, user, project, workspaceId } = context;

    const body = await request.json();

    if (
      !body ||
      typeof body.message !== "string"
    ) {
      return NextResponse.json(
        { message: "Message is required." },
        { status: 400 }
      );
    }

    const messageText = body.message.trim();

    if (!messageText) {
      return NextResponse.json(
        { message: "Message cannot be empty." },
        { status: 400 }
      );
    }

    if (messageText.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          message: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`,
        },
        { status: 400 }
      );
    }

    const newMessage = {
      projectId: project._id,
      workspaceId,
      senderId: new ObjectId(user.id),
      senderName: user.name || user.email || "Team member",
      message: messageText,
      createdAt: new Date(),
    };

    const result = await db
      .collection("projectMessages")
      .insertOne(newMessage);

    return NextResponse.json(
      {
        message: "Message sent successfully.",
        discussion: {
          id: result.insertedId.toString(),
          projectId: project._id.toString(),
          senderId: user.id,
          senderName: newMessage.senderName,
          message: newMessage.message,
          createdAt: newMessage.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST project discussion error:", error);

    return NextResponse.json(
      { message: "Unable to send project message." },
      { status: 500 }
    );
  }
}
