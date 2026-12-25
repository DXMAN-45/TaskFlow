
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import clientPromise from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/auth";
import { ensureDefaultWorkspace } from "../../../../../lib/workspace";
import {
  isValidObjectId,
  getProjectRole,
} from "../../../../../lib/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DB_NAME = "taskflow";

// ============================================
// ACTIVE WORKSPACE
// ============================================

async function getActiveWorkspace(db, user) {
  await ensureDefaultWorkspace(db, user.id);

  const userDocument = await db.collection("users").findOne({
    _id: new ObjectId(user.id),
  });

  if (!userDocument?.activeWorkspaceId) {
    return null;
  }

  const workspaceId = userDocument.activeWorkspaceId;

  if (!ObjectId.isValid(workspaceId)) {
    return null;
  }

  const workspaceObjectId = new ObjectId(workspaceId);

  const membership = await db.collection("workspaceMembers").findOne({
    workspaceId: workspaceObjectId,
    userId: new ObjectId(user.id),
  });

  if (!membership) {
    return null;
  }

  const workspace = await db.collection("workspaces").findOne({
    _id: workspaceObjectId,
  });

  if (!workspace) {
    return null;
  }

  return {
    workspace,
    membership,
  };
}

// ============================================
// POST: Leave project
// ============================================

export async function POST(request, { params }) {
  let session;

  try {
    // Authenticate user.
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Validate project ID.
    const { projectId } = await params;

    if (!isValidObjectId(projectId)) {
      return NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const userId = new ObjectId(user.id);
    const projectObjectId = new ObjectId(projectId);

    // Resolve active workspace.
    const activeWorkspace = await getActiveWorkspace(db, user);

    if (!activeWorkspace) {
      return NextResponse.json(
        { message: "Workspace not found or access denied." },
        { status: 403 }
      );
    }

    const workspaceId = activeWorkspace.workspace._id;

    session = client.startSession();

    let result = null;

    // ========================================
    // TRANSACTION
    // ========================================

    await session.withTransaction(async () => {
      // Fetch project inside the transaction.
      const project = await db.collection("projects").findOne(
        {
          _id: projectObjectId,
          workspaceId,
          $or: [
            { ownerId: userId },
            { "members.userId": userId },
          ],
        },
        { session }
      );

      if (!project) {
        throw new Error("PROJECT_NOT_FOUND");
      }

      const role = getProjectRole(project, user.id);

      // Owners cannot leave their own projects.
      if (role === "owner") {
        throw new Error("OWNER_CANNOT_LEAVE");
      }

      // Only existing project members can leave.
      if (role !== "admin" && role !== "member") {
        throw new Error("NOT_PROJECT_MEMBER");
      }

      const now = new Date();

      // Reassign incomplete tasks to the project owner.
      // Completed tasks remain assigned to their original member.
      const taskResult = await db.collection("tasks").updateMany(
        {
          projectId: projectObjectId,
          assignedTo: {
            $in: [userId, user.id],
          },
          status: {
            $in: ["To do", "In progress"],
          },
        },
        {
          $set: {
            assignedTo: project.ownerId,
            updatedAt: now,
          },
        },
        { session }
      );

      // Remove the user from project membership.
      const projectResult = await db.collection("projects").updateOne(
        {
          _id: projectObjectId,
          workspaceId,
          ownerId: { $ne: userId },
          "members.userId": userId,
        },
        {
          $pull: {
            members: {
              userId,
            },
          },
          $set: {
            updatedAt: now,
          },
        },
        { session }
      );

      if (projectResult.modifiedCount !== 1) {
        throw new Error("MEMBERSHIP_UPDATE_FAILED");
      }

      result = {
        tasksReassigned: taskResult.modifiedCount,
      };
    });

    return NextResponse.json(
      {
        message: "You have successfully left the project.",
        tasksReassigned: result.tasksReassigned,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/projects/[projectId]/leave error:", error);

    if (error.message === "PROJECT_NOT_FOUND") {
      return NextResponse.json(
        { message: "Project not found or access denied." },
        { status: 404 }
      );
    }

    if (error.message === "OWNER_CANNOT_LEAVE") {
      return NextResponse.json(
        {
          message:
            "Project owners cannot leave their own projects. Transfer ownership first.",
        },
        { status: 403 }
      );
    }

    if (error.message === "NOT_PROJECT_MEMBER") {
      return NextResponse.json(
        { message: "You are not a member of this project." },
        { status: 403 }
      );
    }

    if (error.message === "MEMBERSHIP_UPDATE_FAILED") {
      return NextResponse.json(
        { message: "Unable to update project membership." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to leave project. Please try again." },
      { status: 500 }
    );
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
