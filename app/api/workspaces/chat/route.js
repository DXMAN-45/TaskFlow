
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import clientPromise from "../../../../lib/mongodb";
import { getCurrentUser } from "../../../../lib/auth";
import { ensureDefaultWorkspace } from "../../../../lib/workspace";
import ablyChat, { ablyRealtime } from "../../../../lib/ably-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DB_NAME = "taskflow";
const MAX_MESSAGE_LENGTH = 2000;
const MESSAGE_LIMIT = 50;

// ============================================
// WORKSPACE CHAT ACCESS
// ============================================

async function getWorkspaceChatContext() {
    const user = await getCurrentUser();

    if (!user) {
        return {
            error: NextResponse.json(
                { message: "Unauthorized." },
                { status: 401 }
            ),
        };
    }

    if (!ObjectId.isValid(user.id)) {
        return {
            error: NextResponse.json(
                { message: "Invalid user ID." },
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

    const membership = await db
        .collection("workspaceMembers")
        .findOne({
            workspaceId,
            userId,
        });

    if (!membership) {
        return {
            error: NextResponse.json(
                { message: "Workspace access denied." },
                { status: 403 }
            ),
        };
    }

    return {
        db,
        user,
        userId,
        workspaceId,
    };
}

/* ============================================
   GET: FETCH WORKSPACE CHAT MESSAGES
============================================ */

export async function GET() {
    try {
        const context = await getWorkspaceChatContext();

        if (context.error) {
            return context.error;
        }

        const { db, workspaceId } = context;

        const messages = await db
            .collection("workspaceMessages")
            .find({ workspaceId })
            .sort({ createdAt: -1, _id: -1 })
            .limit(MESSAGE_LIMIT)
            .toArray();

        messages.reverse();

        const formattedMessages = messages.map((message) => ({
            id: message._id.toString(),
            workspaceId: message.workspaceId.toString(),
            senderId: message.senderId.toString(),
            senderName: message.senderName,
            message: message.message,
            readBy: (message.readBy || []).map((id) => id.toString()),
            createdAt: message.createdAt,
        }));

        return NextResponse.json(
            {
                workspaceId: workspaceId.toString(),
                messages: formattedMessages,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET workspace chat error:", error);

        return NextResponse.json(
            { message: "Unable to fetch workspace chat." },
            { status: 500 }
        );
    }
}



/* ============================================
   POST: SEND WORKSPACE CHAT MESSAGE
============================================ */

export async function POST(request) {
    try {
        const context = await getWorkspaceChatContext();

        if (context.error) {
            return context.error;
        }

        const { db, user, userId, workspaceId } = context;

        const body = await request.json();

        if (!body || typeof body.message !== "string") {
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

        // 1. Save the message permanently in MongoDB.
        const newMessage = {
            workspaceId,
            senderId: userId,
            senderName: user.name || user.email || "Team member",
            message: messageText,
            readBy: [userId],
            createdAt: new Date(),
        };

        const result = await db
            .collection("workspaceMessages")
            .insertOne(newMessage);

        const savedMessage = {
            id: result.insertedId.toString(),
            workspaceId: workspaceId.toString(),
            senderId: userId.toString(),
            senderName: newMessage.senderName,
            message: newMessage.message,
            createdAt: newMessage.createdAt,
        };

        // 2. Broadcast through Ably Chat.
        let realtimePublished = false;

        try {
            const roomName =
                `workspace:${workspaceId.toString()}:global-chat`;

            const room = await ablyChat.rooms.get(roomName);

            await room.messages.send({
                text: messageText,
                metadata: {
                    mongoMessageId: savedMessage.id,
                    senderId: savedMessage.senderId,
                    senderName: savedMessage.senderName,
                    createdAt: savedMessage.createdAt.toISOString(),
                },
            });

            realtimePublished = true;
        } catch (ablyError) {
            // MongoDB remains the source of truth.
            console.error("Ably message publishing error:", ablyError);
        }

        // 3. Return the saved MongoDB message.
        return NextResponse.json(
            {
                message: "Message saved successfully.",
                chatMessage: savedMessage,
                realtimePublished,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST workspace chat error:", error);

        return NextResponse.json(
            { message: "Unable to send workspace message." },
            { status: 500 }
        );
    }
}

/* ============================================
   PATCH: MARK MESSAGES AS READ
============================================ */

export async function PATCH(request) {
    try {
        const context = await getWorkspaceChatContext();

        if (context.error) {
            return context.error;
        }

        const { db, userId, workspaceId } = context;
        const body = await request.json();

        if (
            !Array.isArray(body.messageIds) ||
            body.messageIds.length === 0 ||
            body.messageIds.length > MESSAGE_LIMIT
        ) {
            return NextResponse.json(
                { message: "Valid message IDs are required." },
                { status: 400 }
            );
        }

        const validIds = body.messageIds.filter(
            (id) => typeof id === "string" && ObjectId.isValid(id)
        );

        if (validIds.length !== body.messageIds.length) {
            return NextResponse.json(
                { message: "One or more message IDs are invalid." },
                { status: 400 }
            );
        }

        const messageObjectIds = validIds.map(
            (id) => new ObjectId(id)
        );

        
const messagesCollection = db.collection("workspaceMessages");

// Find only messages this user has not read yet.
const newlyReadMessages = await messagesCollection
    .find({
        _id: { $in: messageObjectIds },
        workspaceId,
        senderId: { $ne: userId },
        readBy: { $ne: userId },
    })
    .project({ _id: 1 })
    .toArray();

const readMessageIds = newlyReadMessages.map(
    (message) => message._id.toString()
);

if (readMessageIds.length > 0) {
    // Save read status in MongoDB first.
    await messagesCollection.updateMany(
        {
            _id: { $in: newlyReadMessages.map((message) => message._id) },
            workspaceId,
        },
        {
            $addToSet: {
                readBy: userId,
            },
        }
    );

    // Broadcast the receipt through Ably.
    try {
        const roomName =
            `workspace:${workspaceId.toString()}:global-chat`;

        const receiptsChannelName = `${roomName}:receipts`;

        const channel = ablyRealtime.channels.get(receiptsChannelName);

        await channel.publish("messages.read", {
            messageIds: readMessageIds,
            readerId: userId.toString(),
            readerName: user.name || user.email || "Team member",
        });
    } catch (ablyError) {
        console.error("Ably read receipt publishing error:", ablyError);
    }
}
        return NextResponse.json({
            message: "Read receipts updated.",
            readMessageIds: updatedMessages.map(
                (message) => message._id.toString()
            ),
        });
    } catch (error) {
        console.error("PATCH workspace chat error:", error);

        return NextResponse.json(
            { message: "Unable to update read receipts." },
            { status: 500 }
        );
    }
}
