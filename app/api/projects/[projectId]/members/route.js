
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import clientPromise from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/auth";
import { ensureDefaultWorkspace } from "../../../../../lib/workspace";
import { isValidObjectId, getProjectRole } from "../../../../../lib/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DB_NAME = "taskflow";

async function getActiveWorkspace(db, user) {
  await ensureDefaultWorkspace(db, user.id);

  const userDocument = await db.collection("users").findOne({
    _id: new ObjectId(user.id),
  });

  if (!userDocument?.activeWorkspaceId) return null;

  const workspaceId = userDocument.activeWorkspaceId;

  if (!isValidObjectId(workspaceId)) return null;

  const workspaceObjectId = new ObjectId(workspaceId);

  const membership = await db.collection("workspaceMembers").findOne({
    workspaceId: workspaceObjectId,
    userId: new ObjectId(user.id),
  });

  if (!membership) return null;

  return workspaceObjectId;
}

export async function PATCH(request, { params }) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { projectId } = await params;

    if (!isValidObjectId(projectId)) {
      return NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const { memberId, role } = body;

    if (!isValidObjectId(memberId)) {
      return NextResponse.json(
        { message: "Invalid member ID." },
        { status: 400 }
      );
    }

    if (!["admin", "member"].includes(role)) {
      return NextResponse.json(
        { message: "Role must be admin or member." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const workspaceId = await getActiveWorkspace(db, user);

    if (!workspaceId) {
      return NextResponse.json(
        { message: "Workspace not found or access denied." },
        { status: 403 }
      );
    }

    const userId = new ObjectId(user.id);
    const targetMemberId = new ObjectId(memberId);

    const project = await db.collection("projects").findOne({
      _id: new ObjectId(projectId),
      workspaceId,
    });

    if (!project) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 }
      );
    }

    const currentRole = getProjectRole(project, user.id);

    // Only the project owner can change project roles.
    if (currentRole !== "owner") {
      return NextResponse.json(
        { message: "Only the project owner can change member roles." },
        { status: 403 }
      );
    }

    // The owner cannot change their own role.
    if (project.ownerId.toString() === memberId) {
      return NextResponse.json(
        { message: "The project owner's role cannot be changed." },
        { status: 400 }
      );
    }

    // Confirm the target is an existing project member.
    const targetMember = project.members?.find(
      (member) =>
        member.userId.toString() === memberId
    );

    if (!targetMember) {
      return NextResponse.json(
        { message: "This user is not a member of the project." },
        { status: 404 }
      );
    }

    if (!["admin", "member"].includes(targetMember.role)) {
      return NextResponse.json(
        { message: "This member's role cannot be changed." },
        { status: 400 }
      );
    }

    if (targetMember.role === role) {
      return NextResponse.json(
        { message: `This member is already a ${role}.` },
        { status: 200 }
      );
    }

    const result = await db.collection("projects").updateOne(
      {
        _id: project._id,
        workspaceId,
        ownerId: userId,
        members: {
          $elemMatch: {
            userId: targetMemberId,
            role: targetMember.role,
          },
        },
      },
      {
        $set: {
          "members.$.role": role,
          updatedAt: new Date(),
        },
      }
    );

    if (result.modifiedCount !== 1) {
      return NextResponse.json(
        { message: "Unable to update member role. Please try again." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message: `Member role updated to ${role}.`,
        memberId,
        role,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH project member role error:", error);

    return NextResponse.json(
      { message: "Unable to update member role." },
      { status: 500 }
    );
  }
}
