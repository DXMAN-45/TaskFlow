import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import clientPromise from "../../../../lib/mongodb";
import { getCurrentUser } from "../../../../lib/auth";
import { ensureDefaultWorkspace } from "../../../../lib/workspace";
import {
  isValidObjectId,
  getProjectRole,
  canManageProject,
  canDeleteProject,
} from "../../../../lib/permissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DB_NAME = "taskflow";

const allowedPriorities = ["Low", "Medium", "High", "Urgent"];

const allowedColors = [
  "indigo",
  "violet",
  "sky",
  "emerald",
  "rose",
  "amber",
];

const editableFields = [
  "name",
  "description",
  "category",
  "priority",
  "color",
  "deadline",
  "archived",
  "memberIds",
];

// ============================================
// VALIDATION
// ============================================

function validateUpdates(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return "Invalid request body.";
  }

  const keys = Object.keys(body);

  if (keys.length === 0) {
    return "No updates provided.";
  }

  const invalidField = keys.find(
    (key) => !editableFields.includes(key)
  );

  if (invalidField) {
    return `Field "${invalidField}" cannot be updated.`;
  }

  if ("name" in body) {
    if (
      typeof body.name !== "string" ||
      !body.name.trim()
    ) {
      return "Project name is required.";
    }

    if (body.name.trim().length > 100) {
      return "Project name cannot exceed 100 characters.";
    }
  }

  if ("description" in body) {
    if (
      typeof body.description !== "string" ||
      body.description.length > 2000
    ) {
      return "Invalid project description.";
    }
  }

  if (
    "category" in body &&
    (typeof body.category !== "string" ||
      body.category.length > 80)
  ) {
    return "Invalid project category.";
  }

  if (
    "priority" in body &&
    !allowedPriorities.includes(body.priority)
  ) {
    return "Invalid project priority.";
  }

  if (
    "color" in body &&
    !allowedColors.includes(body.color)
  ) {
    return "Invalid project color.";
  }

  if (
    "archived" in body &&
    typeof body.archived !== "boolean"
  ) {
    return "Archived must be true or false.";
  }

  if (
    "deadline" in body &&
    body.deadline !== null &&
    body.deadline !== ""
  ) {
    if (
      typeof body.deadline !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.deadline)
    ) {
      return "Deadline must use YYYY-MM-DD format.";
    }

    const date = new Date(
      `${body.deadline}T00:00:00.000Z`
    );

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== body.deadline
    ) {
      return "Invalid deadline.";
    }
  }
if (
  "memberIds" in body &&
  (!Array.isArray(body.memberIds) ||
    body.memberIds.some(
      (id) =>
        typeof id !== "string" ||
        !ObjectId.isValid(id)
    ))
) {
  return "Invalid project members.";
}

if (
  "memberIds" in body &&
  new Set(body.memberIds).size !== body.memberIds.length
) {
  return "Duplicate project members are not allowed.";
}
  return null;
}
async function buildUpdatedProjectMembers({
  db,
  project,
  workspaceId,
  memberIds,
}) {
  const ownerId = project.ownerId.toString();

  // The owner is always retained, regardless of the submitted list.
const selectedIds = [
  ...new Set(
    memberIds
      .map((id) => id.toLowerCase())
      .filter((id) => id !== ownerId.toLowerCase())
  ),
];

  const selectedObjectIds = selectedIds.map(
    (id) => new ObjectId(id)
  );

  // Every selected user must belong to the active workspace.
  const workspaceMembers = await db
    .collection("workspaceMembers")
    .find({
      workspaceId,
      userId: { $in: selectedObjectIds },
    })
    .toArray();

  if (workspaceMembers.length !== selectedObjectIds.length) {
    return {
      error:
        "One or more selected users are not members of this workspace.",
    };
  }

  const existingMembers = Array.isArray(project.members)
    ? project.members
    : [];

  const existingMemberMap = new Map(
    existingMembers.map((member) => [
      member.userId.toString(),
      member,
    ])
  );

  const selectedIdSet = new Set(selectedIds);

  // Identify members being removed.
  const removedIds = existingMembers
    .filter(
      (member) =>
        member.userId.toString() !== ownerId &&
        !selectedIdSet.has(member.userId.toString())
    )
    .map((member) => member.userId.toString());

  // Do not remove anyone who still has tasks assigned to them.
  if (removedIds.length > 0) {
    const removedObjectIds = removedIds.map(
      (id) => new ObjectId(id)
    );

    const assignedTasks = await db
      .collection("tasks")
      .find({
        projectId: project._id,
        assignedTo: {
          $in: [
            ...removedObjectIds,
            ...removedIds,
          ],
        },
      })
      .limit(1)
      .toArray();

    if (assignedTasks.length > 0) {
      return {
        error:
          "One or more members still have assigned tasks. Reassign or unassign their tasks before removing them.",
        status: 409,
      };
    }
  }

  // Preserve the owner's existing member record and role.
  let ownerMember = existingMemberMap.get(ownerId);

  if (!ownerMember) {
    const ownerUser = await db.collection("users").findOne({
      _id: project.ownerId,
    });

    ownerMember = {
      userId: project.ownerId,
      name: ownerUser?.name || "Project owner",
      role: "owner",
      joinedAt: project.createdAt || new Date(),
    };
  } else {
    ownerMember = {
      ...ownerMember,
      role: "owner",
    };
  }

  const updatedMembers = [
    ownerMember,
    ...workspaceMembers.map((workspaceMember) => {
      const id = workspaceMember.userId.toString();
      const existingMember = existingMemberMap.get(id);

      // Keep existing project roles and joined dates.
      if (existingMember) {
        return existingMember;
      }

      // Newly added members start with the member role.
      return {
        userId: workspaceMember.userId,
        name: workspaceMember.name || "Workspace member",
        role: "member",
        joinedAt: new Date(),
      };
    }),
  ];

  return {
    members: updatedMembers,
  };
}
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

  const membership = await db
    .collection("workspaceMembers")
    .findOne({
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
// PROJECT CONTEXT
// ============================================

async function getProjectContext(params) {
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

  if (!isValidObjectId(projectId)) {
    return {
      error: NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 }
      ),
    };
  }

  const client = await clientPromise;
  const db = client.db(DB_NAME);

  // Resolve active workspace.
  const activeWorkspace = await getActiveWorkspace(
    db,
    user
  );

  if (!activeWorkspace) {
    return {
      error: NextResponse.json(
        { message: "Workspace not found or access denied." },
        { status: 403 }
      ),
    };
  }

  const workspaceId = activeWorkspace.workspace._id;
  const userId = new ObjectId(user.id);

  // Fetch project only from active workspace.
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
        { message: "Project not found." },
        { status: 404 }
      ),
    };
  }

  const role = getProjectRole(project, user.id);

  return {
    db,
    project,
    user,
    role,
    workspaceId,
    workspaceMembership: activeWorkspace.membership,
  };
}

// ============================================
// GET: Fetch one project
// ============================================

export async function GET(request, { params }) {
  try {
    const context = await getProjectContext(params);

    if (context.error) {
      return context.error;
    }

    return NextResponse.json(
      { project: context.project },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "GET /api/projects/[projectId] error:",
      error
    );

    return NextResponse.json(
      { message: "Unable to fetch project." },
      { status: 500 }
    );
  }
}

// ============================================
// PATCH: Update project
// ============================================

export async function PATCH(request, { params }) {
  try {
    const context = await getProjectContext(params);

    if (context.error) {
      return context.error;
    }

    const { db, project, role, workspaceId } = context;

    if (!canManageProject(role)) {
      return NextResponse.json(
        {
          message:
            "You do not have permission to update this project.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const validationError = validateUpdates(body);

    if (validationError) {
      return NextResponse.json(
        { message: validationError },
        { status: 400 }
      );
    }

const updates = {};

// Handle project membership separately.
if ("memberIds" in body) {
  const membershipResult = await buildUpdatedProjectMembers({
    db,
    project,
    workspaceId,
    memberIds: body.memberIds,
  });

  if (membershipResult.error) {
    return NextResponse.json(
      { message: membershipResult.error },
      { status: membershipResult.status || 400 }
    );
  }

  updates.members = membershipResult.members;
}

// Handle normal project fields.
for (const [key, value] of Object.entries(body)) {
  if (key === "memberIds") {
    continue;
  }

  if (key === "name") {
    updates.name = value.trim();
  } else if (key === "description") {
    updates.description = value.trim();
  } else if (key === "category") {
    updates.category = value.trim() || "Other";
  } else if (key === "deadline") {
    updates.deadline = value || null;
  } else {
    updates[key] = value;
  }
}


    updates.updatedAt = new Date();

    // Update only inside the active workspace.
    await db.collection("projects").updateOne(
      {
        _id: project._id,
        workspaceId,
      },
      {
        $set: updates,
      }
    );

    const updatedProject = await db
      .collection("projects")
      .findOne({
        _id: project._id,
        workspaceId,
      });

    return NextResponse.json(
      {
        message: "Project updated successfully.",
        project: updatedProject,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "PATCH /api/projects/[projectId] error:",
      error
    );

    return NextResponse.json(
      { message: "Unable to update project." },
      { status: 500 }
    );
  }
}

// ============================================
// DELETE: Delete project and associated tasks
// ============================================

export async function DELETE(request, { params }) {
  try {
    const context = await getProjectContext(params);

    if (context.error) {
      return context.error;
    }

    const { db, project, role, workspaceId, user } =
      context;

    if (!canDeleteProject(role)) {
      return NextResponse.json(
        {
          message:
            "Only the project owner can delete this project.",
        },
        { status: 403 }
      );
    }

    // Delete only tasks associated with this project.
    await db.collection("tasks").deleteMany({
      projectId: project._id,
    });

    // Delete only the project inside this workspace.
    const result = await db.collection("projects").deleteOne({
      _id: project._id,
      workspaceId,
      ownerId: new ObjectId(user.id),
    });

    if (result.deletedCount !== 1) {
      return NextResponse.json(
        { message: "Unable to delete project." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message:
          "Project and its tasks deleted successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "DELETE /api/projects/[projectId] error:",
      error
    );

    return NextResponse.json(
      { message: "Unable to delete project." },
      { status: 500 }
    );
  }
}