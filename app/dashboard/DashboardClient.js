"use client";

import WorkspaceSwitcher from "../component/WorkspaceSwitcher";
import Sidebar from "../component/Sidebar";
import Sidebarmob from "../component/Sidebarmob";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";

const TASK_FILTERS = ["All", "In progress", "To do", "Completed", "Overdue"];

function getId(value) {
  if (value === null || value === undefined) return "";

  if (typeof value === "object") {
    const nestedId = value.id || value._id || value.userId || value.$oid;

    if (nestedId) return String(nestedId);

    if (
      typeof value.toString === "function" &&
      value.toString !== Object.prototype.toString
    ) {
      return value.toString();
    }

    return "";
  }

  return String(value);
}

function toDateOnly(value) {
  if (!value) return "";

  if (typeof value === "string") return value.slice(0, 10);

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toISOString().slice(0, 10);
}

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  const dateOnly = toDateOnly(value);

  if (!dateOnly) return "No due date";

  const date = new Date(`${dateOnly}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "No due date";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatLongDate() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getInitials(name = "User") {
  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function normalizeStatus(status) {
  const value = String(status || "To do").trim().toLowerCase();

  if (value === "todo" || value === "to do") return "To do";

  if (value === "in progress" || value === "in-progress") {
    return "In progress";
  }

  if (
    value === "completed" ||
    value === "complete" ||
    value === "done"
  ) {
    return "Completed";
  }

  return status || "To do";
}

function normalizePriority(priority) {
  const value = String(priority || "Medium").trim().toLowerCase();

  if (value === "high") return "High";
  if (value === "low") return "Low";

  return "Medium";
}

function normalizeProject(project) {
  const members = Array.isArray(project?.members)
    ? project.members
    : [];

  return {
    ...project,
    id: getId(project?._id || project?.id),
    name: project?.name || "Untitled project",
    members,
  };
}

function normalizeTask(
  task,
  projectById,
  currentUserId,
  currentUserName
) {
  const projectId = getId(task?.projectId) || null;
  const project = projectId ? projectById.get(projectId) : null;
  const members = project?.members || [];

  const assignedToId = getId(task?.assignedTo);
  const createdById = getId(task?.createdBy);

  const dueDate = toDateOnly(task?.dueDate);
  const status = normalizeStatus(task?.status);

  const isOverdue =
    status === "Overdue" ||
    Boolean(task?.overdue) ||
    Boolean(
      dueDate &&
      dueDate < getTodayDate() &&
      status !== "Completed"
    );

  const assignee = members.find(
    (member) =>
      getId(member?.userId || member?._id || member?.id) ===
      assignedToId
  );

  const creator = members.find(
    (member) =>
      getId(member?.userId || member?._id || member?.id) ===
      createdById
  );

  return {
    id: getId(task?._id || task?.id),
    title: task?.title || "Untitled task",
    description: task?.description || "",

    projectId,

    projectName:
      project?.name || (projectId ? "Project" : "Personal task"),

    assignedToId,

    assignedTo:
      assignedToId === currentUserId
        ? currentUserName
        : assignee?.name || (assignedToId ? "Project member" : "Unassigned"),

    createdById,

    createdBy:
      createdById === currentUserId
        ? currentUserName
        : creator?.name || "Workspace member",

    priority: normalizePriority(task?.priority),
    status,
    dueDate,
    overdue: isOverdue,
  };
}

async function requestJson(url) {
  const response = await fetch(url, {
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || `Unable to load ${url}.`
    );
  }

  return data;
}

async function requestOptionalJson(url) {
  try {
    return await requestJson(url);
  } catch (error) {
    console.warn(
      `Optional dashboard request failed (${url}):`,
      error
    );

    return null;
  }
}

function Avatar({ name, image, size = "normal" }) {
  const sizeClass =
    size === "small"
      ? "h-8 w-8 text-[10px]"
      : "h-10 w-10 text-xs";

  if (image) {
    return (
      <img
        src={image}
        alt={name || "User"}
        className={`${sizeClass} shrink-0 rounded-full border-2 border-white object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border-2 border-white bg-indigo-100 font-bold text-indigo-700`}
      aria-label={name || "User"}
      title={name || "User"}
    >
      {getInitials(name)}
    </div>
  );
}

function StatusBadge({ task }) {
  const label =
    task.overdue && task.status !== "Completed"
      ? "Overdue"
      : task.status;

  const styles = {
    "To do": "border-slate-200 bg-slate-50 text-slate-600",
    "In progress": "border-blue-100 bg-blue-50 text-blue-700",
    Completed: "border-emerald-100 bg-emerald-50 text-emerald-700",
    Overdue: "border-red-100 bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        styles[label] || styles["To do"]
      }`}
    >
      {label}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const styles = {
    High: "bg-rose-50 text-rose-700",
    Medium: "bg-amber-50 text-amber-700",
    Low: "bg-emerald-50 text-emerald-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        styles[priority] || styles.Medium
      }`}
    >
      {priority}
    </span>
  );
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  tone,
}) {
  const tones = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

function PanelHeading({
  eyebrow,
  title,
  description,
  action,
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-500">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-1 text-base font-bold text-slate-900">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-xs leading-5 text-slate-400">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}

function EmptyState({
  icon: Icon = ListTodo,
  title,
  description,
  action,
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-5 py-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon size={21} />
      </div>

      <h3 className="mt-3 text-sm font-semibold text-slate-700">
        {title}
      </h3>

      {description && (
        <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
          {description}
        </p>
      )}

      {action}
    </div>
  );
}

function ProgressRing({
  percentage,
  completed,
  total,
}) {
  return (
    <div className="flex items-center gap-5">
      <div
        className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(#4f46e5 ${
            percentage * 3.6
          }deg, #eef2f7 0deg)`,
        }}
      >
        <div className="flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full bg-white">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {percentage}%
          </span>

          <span className="text-[10px] font-medium text-slate-400">
            complete
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">
          Your task progress
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-400">
          {completed} of {total} tasks completed.
        </p>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{
              width: `${percentage}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function DashboardClient({ user = {} }) {
  const [dashboard, setDashboard] = useState({
    tasks: [],
    projects: [],
    workspaces: [],
    members: [],
    invitations: [],
    activeWorkspaceId: "",
    userId: "",
    userName: user?.name || "there",
    userImage: user?.image || null,
    userEmail: user?.email || "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setIsLoading(true);
      setPageError("");

      try {
        const [
          tasksData,
          projectsData,
          sessionData,
          workspacesData,
          membersData,
          invitationsData,
        ] = await Promise.all([
          requestJson("/api/tasks"),
          requestJson("/api/projects"),
          requestJson("/api/auth/session"),
          requestOptionalJson("/api/workspaces"),
          requestOptionalJson("/api/workspaces/members"),
          requestOptionalJson("/api/invitations/received"),
        ]);

        const sessionUser = sessionData?.user;

        const userId = getId(
          sessionUser?.id || sessionUser?._id
        );

        if (!userId) {
          throw new Error(
            "Your session could not be verified. Please sign in again."
          );
        }

        const userName =
          sessionUser?.name ||
          sessionUser?.email ||
          user?.name ||
          "there";

        const rawProjects = Array.isArray(projectsData?.projects)
          ? projectsData.projects
          : [];

        const projects = rawProjects.map(normalizeProject);

        const projectById = new Map(
          projects.map((project) => [
            project.id,
            project,
          ])
        );

        const rawTasks = Array.isArray(tasksData?.tasks)
          ? tasksData.tasks
          : [];

        const normalizedTasks = rawTasks.map((task) =>
          normalizeTask(
            task,
            projectById,
            userId,
            userName
          )
        );

        // Personal tasks belong to their creator.
        // Project tasks belong to their assignee.
        const myTasks = normalizedTasks.filter((task) =>
          task.projectId
            ? task.assignedToId === userId
            : task.createdById === userId
        );

        const members = Array.isArray(membersData?.members)
          ? membersData.members
          : [];

        const invitations = Array.isArray(
          invitationsData?.invitations
        )
          ? invitationsData.invitations
          : [];

        const workspaces = Array.isArray(
          workspacesData?.workspaces
        )
          ? workspacesData.workspaces
          : [];

        if (isMounted) {
          setDashboard({
            tasks: myTasks,
            projects,
            workspaces,
            members,
            invitations,

            activeWorkspaceId: getId(
              workspacesData?.activeWorkspaceId
            ),

            userId,
            userName,

            userImage:
              sessionUser?.image ||
              user?.image ||
              null,

            userEmail:
              sessionUser?.email ||
              user?.email ||
              "",
          });
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);

        if (isMounted) {
          setPageError(
            error?.message ||
              "Something went wrong while loading your dashboard."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [
    refreshKey,
    user?.email,
    user?.image,
    user?.name,
  ]);

  const {
    tasks,
    projects,
    workspaces,
    members,
    invitations,
    activeWorkspaceId,
    userId,
    userName,
    userImage,
  } = dashboard;

  const pendingInvitations = useMemo(
    () =>
      invitations.filter(
        (invitation) =>
          invitation?.status === "pending"
      ),
    [invitations]
  );

  const activeWorkspace = useMemo(
    () =>
      workspaces.find(
        (workspace) =>
          getId(workspace?._id || workspace?.id) ===
          activeWorkspaceId
      ),
    [workspaces, activeWorkspaceId]
  );

  const currentMembership = useMemo(
    () =>
      members.find(
        (member) =>
          getId(
            member?.userId ||
              member?._id ||
              member?.id
          ) === userId
      ),
    [members, userId]
  );

  const workspaceRole =
    currentMembership?.workspaceRole ||
    activeWorkspace?.role ||
    "Member";

  const workspaceName =
    activeWorkspace?.name || "Your workspace";

  const workspaceMemberCount =
    members.length || activeWorkspace?.memberCount || 0;

  const counts = useMemo(() => {
    const completed = tasks.filter(
      (task) => task.status === "Completed"
    ).length;

    const inProgress = tasks.filter(
      (task) => task.status === "In progress"
    ).length;

    const overdue = tasks.filter(
      (task) =>
        task.overdue &&
        task.status !== "Completed"
    ).length;

    return {
      total: tasks.length,
      completed,
      inProgress,
      overdue,
      open: tasks.length - completed,

      completion: tasks.length
        ? Math.round(
            (completed / tasks.length) * 100
          )
        : 0,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      let matchesFilter = true;

      if (activeFilter === "Overdue") {
        matchesFilter =
          task.overdue &&
          task.status !== "Completed";
      } else if (activeFilter !== "All") {
        matchesFilter =
          task.status === activeFilter;
      }

      if (!matchesFilter) return false;
      if (!query) return true;

      return [
        task.title,
        task.description,
        task.projectName,
        task.assignedTo,
        task.priority,
        task.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [tasks, activeFilter, searchQuery]);

  const upcomingTasks = useMemo(() => {
    const today = getTodayDate();

    return tasks
      .filter(
        (task) =>
          task.dueDate &&
          task.dueDate >= today &&
          task.status !== "Completed"
      )
      .sort((a, b) =>
        a.dueDate.localeCompare(b.dueDate)
      )
      .slice(0, 4);
  }, [tasks]);

  const overdueTasks = useMemo(
    () =>
      tasks
        .filter(
          (task) =>
            task.overdue &&
            task.status !== "Completed"
        )
        .sort((a, b) =>
          a.dueDate.localeCompare(b.dueDate)
        )
        .slice(0, 3),
    [tasks]
  );

  const visibleProjects = projects.slice(0, 4);
  const visibleMembers = members.slice(0, 5);

  function resetSearchAndFilters() {
    setActiveFilter("All");
    setSearchQuery("");
  }

  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#f6f7fb] text-slate-800">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar active="overview" />
      </div>

      {/* Mobile sidebar */}
      <div className="lg:hidden">
        <Sidebarmob active="overview" />
      </div>

      <section className="ml-[76px] flex min-w-0 flex-1 flex-col overflow-hidden lg:ml-0">
        {/* Top navigation */}
        <header className="z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 sm:px-7 lg:px-9">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Workspace</span>
              <ChevronRight size={13} />
              <span className="font-medium text-slate-600">
                Overview
              </span>
            </div>

            <div className="mt-2 w-[min(190px,48vw)] sm:w-64">
              <WorkspaceSwitcher />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            {/* Desktop search */}
            <div className="relative hidden md:block">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search your tasks"
                className="h-10 w-52 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-300 focus:bg-white lg:w-64"
              />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setShowNotifications((value) => !value)
                }
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
                aria-label="Open notifications"
                aria-expanded={showNotifications}
              >
                <Bell size={18} />

                {pendingInvitations.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {pendingInvitations.length > 9
                      ? "9+"
                      : pendingInvitations.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-40 cursor-default"
                    aria-label="Close notifications"
                    onClick={() =>
                      setShowNotifications(false)
                    }
                  />

                  <div className="absolute right-0 top-12 z-50 w-[min(340px,calc(100vw-104px))] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Notifications
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Workspace invitations
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setShowNotifications(false)
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                        aria-label="Close notifications"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    {pendingInvitations.length === 0 ? (
                      <p className="rounded-xl bg-slate-50 px-3 py-5 text-center text-xs text-slate-500">
                        You have no pending invitations.
                      </p>
                    ) : (
                      <div className="max-h-60 space-y-2 overflow-y-auto">
                        {pendingInvitations
                          .slice(0, 4)
                          .map((invitation) => (
                            <div
                              key={getId(
                                invitation?._id ||
                                  invitation?.id
                              )}
                              className="rounded-xl bg-indigo-50/80 p-3"
                            >
                              <div className="flex items-start gap-2.5">
                                <Users
                                  size={17}
                                  className="mt-0.5 shrink-0 text-indigo-600"
                                />

                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-800">
                                    Workspace invitation
                                  </p>

                                  <p className="mt-1 text-xs leading-5 text-slate-500">
                                    {invitation?.inviterUsername ||
                                      "A workspace member"}{" "}
                                    invited you to join{" "}
                                    <span className="font-semibold text-slate-700">
                                      {invitation?.workspaceName ||
                                        "a workspace"}
                                    </span>
                                    .
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}

                    <Link
                      href="/invitations"
                      onClick={() =>
                        setShowNotifications(false)
                      }
                      className="mt-3 flex h-10 items-center justify-center rounded-xl bg-slate-900 text-xs font-semibold text-white transition hover:bg-slate-700"
                    >
                      View invitations
                      <ArrowUpRight
                        size={14}
                        className="ml-1.5"
                      />
                    </Link>
                  </div>
                </>
              )}
            </div>

       {/* User profile */}
<div
  onClick={() => (window.location.href = "/setting")}
  role="link"
  tabIndex={0}
  onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      window.location.href = "/setting";
    }
  }}
  className="flex cursor-pointer items-center gap-2 border-l border-slate-200 pl-2 transition-opacity hover:opacity-80 sm:pl-4"
>
  <Avatar
    name={userName}
    image={userImage}
  />

  <div className="hidden min-w-0 sm:block">
    <p className="max-w-32 truncate text-xs font-bold text-slate-800">
      {userName}
    </p>

    <p className="mt-0.5 text-[10px] capitalize text-slate-400">
      {workspaceRole}
    </p>
  </div>
</div>

{/* Close header right-side container */}
</div>
</header>

        {/* Mobile search */}
        <div className="border-b border-slate-200/80 bg-white px-4 py-3 md:hidden">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Search your tasks"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-indigo-300 focus:bg-white"
            />
          </div>
        </div>

        {/* Scrollable dashboard */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7 lg:px-9 lg:py-8">
          <div className="mx-auto max-w-[1480px]">
            {/* Page heading */}
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-500">
                  <LayoutDashboard size={14} />
                  Your workspace at a glance
                </div>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Welcome back, {userName.split(" ")[0]}.
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Here is what needs your attention today.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden text-xs text-slate-400 sm:block">
                  {formatLongDate()}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setRefreshKey((value) => value + 1)
                  }
                  disabled={isLoading}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={14}
                    className={
                      isLoading ? "animate-spin" : ""
                    }
                  />
                  Refresh
                </button>

                <Link
                  href="/tasks"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
                >
                  <ListTodo size={15} />
                  Go to tasks
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Error state */}
            {pageError ? (
              <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <AlertCircle size={22} />
                </div>

                <h2 className="mt-4 text-base font-bold text-slate-900">
                  We couldn&apos;t load your overview
                </h2>

                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                  {pageError}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setRefreshKey((value) => value + 1)
                  }
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </div>
            ) : isLoading ? (
              /* Loading skeleton */
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {Array.from({ length: 4 }).map(
                    (_, index) => (
                      <div
                        key={index}
                        className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
                      />
                    )
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                  <div className="h-[430px] animate-pulse rounded-2xl border border-slate-200 bg-white xl:col-span-2" />
                  <div className="h-[430px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
                </div>
              </div>
            ) : (
              <>
                {/* Workspace identity strip */}
                <section className="mb-6 overflow-hidden rounded-2xl bg-slate-950 text-white shadow-[0_12px_35px_rgba(15,23,42,0.12)]">
                  <div className="relative flex flex-col justify-between gap-6 px-5 py-6 sm:flex-row sm:items-center sm:px-7">
                    <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border-[34px] border-indigo-500/15" />

                    <div className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-indigo-500/10 blur-2xl" />

                    <div className="relative min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-300">
                        Active workspace
                      </p>

                      <h2 className="mt-2 truncate text-xl font-bold sm:text-2xl">
                        {workspaceName}
                      </h2>

                      <p className="mt-1 text-xs text-slate-400">
                        Your workspace overview, projects and team at a glance.
                      </p>
                    </div>

                    <div className="relative grid grid-cols-2 gap-3 sm:min-w-[300px]">
                      <div className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
                        <div className="flex items-center gap-2 text-slate-400">
                          <FolderKanban size={14} />
                          <span className="text-[10px] font-medium">
                            Projects
                          </span>
                        </div>

                        <p className="mt-2 text-2xl font-bold">
                          {projects.length}
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Users size={14} />
                          <span className="text-[10px] font-medium">
                            Members
                          </span>
                        </div>

                        <p className="mt-2 text-2xl font-bold">
                          {workspaceMemberCount || "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Personal task metrics */}
                <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <MetricCard
                    title="My open tasks"
                    value={counts.open}
                    description="Tasks assigned to you or created by you"
                    icon={ListTodo}
                    tone="indigo"
                  />

                  <MetricCard
                    title="In progress"
                    value={counts.inProgress}
                    description="Tasks currently being worked on"
                    icon={Clock3}
                    tone="blue"
                  />

                  <MetricCard
                    title="Completed"
                    value={counts.completed}
                    description="Tasks you have finished"
                    icon={CheckCircle2}
                    tone="green"
                  />

                  <MetricCard
                    title="Overdue"
                    value={counts.overdue}
                    description="Past-due tasks that are not completed"
                    icon={AlertCircle}
                    tone="red"
                  />
                </section>

                {/* Main dashboard grid */}
                <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
                  <div className="min-w-0 space-y-5 xl:col-span-2">
                    {/* My tasks */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
                      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                        <PanelHeading
                          eyebrow="Personal overview"
                          title="My tasks"
                          description="A focused view of the work assigned to you."
                          action={
                            <Link
                              href="/tasks"
                              className="hidden items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 sm:inline-flex"
                            >
                              Open tasks
                              <ArrowUpRight size={14} />
                            </Link>
                          }
                        />
                      </div>

                      {/* Task filters */}
                      <div className="flex gap-2 overflow-x-auto border-b border-slate-100 px-5 py-3 sm:px-6">
                        {TASK_FILTERS.map((filter) => (
                          <button
                            key={filter}
                            type="button"
                            onClick={() =>
                              setActiveFilter(filter)
                            }
                            className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-semibold transition ${
                              activeFilter === filter
                                ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                                : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            }`}
                          >
                            {filter}

                            {filter === "All" && (
                              <span className="ml-1.5 opacity-70">
                                {tasks.length}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>

                      {/* Task list */}
                      {filteredTasks.length === 0 ? (
                        <EmptyState
                          title={
                            tasks.length === 0
                              ? "No tasks assigned to you yet"
                              : "No matching tasks"
                          }
                          description={
                            tasks.length === 0
                              ? "When a project task is assigned to you or you create a personal task, it will appear here."
                              : "Try another filter or change your search."
                          }
                          action={
                            tasks.length > 0 ? (
                              <button
                                type="button"
                                onClick={resetSearchAndFilters}
                                className="mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                              >
                                Clear filters
                              </button>
                            ) : (
                              <Link
                                href="/tasks"
                                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                              >
                                Open Tasks
                                <ArrowRight size={13} />
                              </Link>
                            )
                          }
                        />
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {filteredTasks.slice(0, 7).map((task) => (
                            <Link
                              key={task.id}
                              href="/tasks"
                              className="group flex items-start gap-3 px-5 py-4 transition hover:bg-slate-50/80 sm:px-6"
                            >
                              <span
                                className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                  task.status === "Completed"
                                    ? "border-emerald-500 bg-emerald-500 text-white"
                                    : "border-slate-300 text-transparent group-hover:border-indigo-400"
                                }`}
                              >
                                {task.status === "Completed" && (
                                  <Check size={12} />
                                )}
                              </span>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p
                                    className={`truncate text-sm font-semibold ${
                                      task.status === "Completed"
                                        ? "text-slate-400 line-through"
                                        : "text-slate-800"
                                    }`}
                                  >
                                    {task.title}
                                  </p>

                                  {task.overdue &&
                                    task.status !== "Completed" && (
                                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-rose-600">
                                        Late
                                      </span>
                                    )}
                                </div>

                                <p className="mt-1 truncate text-xs text-slate-400">
                                  {task.projectName}
                                </p>

                                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                  <StatusBadge task={task} />
                                  <PriorityBadge priority={task.priority} />
                                </div>
                              </div>

                              <div className="hidden shrink-0 flex-col items-end gap-2 sm:flex">
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                  <CalendarDays size={13} />
                                  {formatDate(task.dueDate)}
                                </div>

                                <span className="text-[10px] text-slate-400">
                                  {task.assignedTo}
                                </span>
                              </div>

                              <ArrowUpRight
                                size={15}
                                className="mt-1 shrink-0 text-slate-300 transition group-hover:text-indigo-500"
                              />
                            </Link>
                          ))}
                        </div>
                      )}

                      {filteredTasks.length > 7 && (
                        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-center sm:px-6">
                          <Link
                            href="/tasks"
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            View all {filteredTasks.length} matching tasks
                            <ArrowRight
                              size={13}
                              className="ml-1 inline"
                            />
                          </Link>
                        </div>
                      )}
                    </section>

                    {/* Project overview */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <PanelHeading
                          eyebrow="Team context"
                          title="Projects in this workspace"
                          description="Projects you can access in the selected workspace."
                        />

                        <Link
                          href="/projects"
                          className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                          View all
                          <ArrowUpRight
                            size={14}
                            className="ml-1 inline"
                          />
                        </Link>
                      </div>

                      {visibleProjects.length === 0 ? (
                        <EmptyState
                          icon={FolderKanban}
                          title="No projects in this workspace"
                          description="Projects you create or join will appear here."
                          action={
                            <Link
                              href="/projects"
                              className="mt-3 text-xs font-semibold text-indigo-600"
                            >
                              Go to Projects
                              <ArrowRight
                                size={13}
                                className="ml-1 inline"
                              />
                            </Link>
                          }
                        />
                      ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {visibleProjects.map((project) => {
                            const projectId = project.id;
                            const projectMemberCount =
                              project.members?.length || 0;

                            return (
                              <Link
                                key={projectId}
                                href="/projects"
                                className="group rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                    <FolderKanban size={17} />
                                  </div>

                                  <ArrowUpRight
                                    size={15}
                                    className="text-slate-300 transition group-hover:text-indigo-500"
                                  />
                                </div>

                                <h3 className="mt-4 truncate text-sm font-bold text-slate-800">
                                  {project.name}
                                </h3>

                                <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-slate-400">
                                  {project.description ||
                                    "Open this project to see its tasks and details."}
                                </p>

                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                  <span className="text-[10px] font-medium text-slate-400">
                                    {projectMemberCount}{" "}
                                    {projectMemberCount === 1
                                      ? "member"
                                      : "members"}
                                  </span>

                                  <span className="text-[10px] font-semibold text-indigo-600">
                                    Open project
                                  </span>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* Right-hand workspace context */}
                  <aside className="space-y-5">
                    {/* Progress */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
                      <PanelHeading
                        eyebrow="Your workload"
                        title="Task progress"
                        description="Completion across your personal task list."
                      />

                      <div className="mt-6">
                        <ProgressRing
                          percentage={counts.completion}
                          completed={counts.completed}
                          total={counts.total}
                        />
                      </div>

                      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-[10px] font-medium text-slate-400">
                            Open tasks
                          </p>

                          <p className="mt-1 text-lg font-bold text-slate-800">
                            {counts.open}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-medium text-slate-400">
                            Overdue
                          </p>

                          <p
                            className={`mt-1 text-lg font-bold ${
                              counts.overdue > 0
                                ? "text-rose-600"
                                : "text-slate-800"
                            }`}
                          >
                            {counts.overdue}
                          </p>
                        </div>
                      </div>
                    </section>

                    {/* Upcoming deadlines */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <PanelHeading
                          eyebrow="Stay ahead"
                          title="Upcoming deadlines"
                          description="Your next tasks with a due date."
                        />

                        <CalendarDays
                          size={18}
                          className="shrink-0 text-indigo-500"
                        />
                      </div>

                      {upcomingTasks.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 px-3 py-5 text-center text-xs text-slate-400">
                          No upcoming deadlines found.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {upcomingTasks.map((task) => (
                            <Link
                              key={task.id}
                              href="/tasks"
                              className="group flex items-start gap-3"
                            >
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <CalendarDays size={16} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-slate-800 group-hover:text-indigo-600">
                                  {task.title}
                                </p>

                                <p className="mt-1 text-[10px] text-slate-400">
                                  {formatDate(task.dueDate)}
                                </p>
                              </div>

                              <ChevronRight
                                size={15}
                                className="mt-1 shrink-0 text-slate-300"
                              />
                            </Link>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Overdue tasks */}
                    {overdueTasks.length > 0 && (
                      <section className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5 sm:p-6">
                        <div className="mb-4 flex items-center gap-2">
                          <AlertCircle
                            size={17}
                            className="text-rose-600"
                          />

                          <h2 className="text-sm font-bold text-rose-900">
                            Needs attention
                          </h2>
                        </div>

                        <div className="space-y-3">
                          {overdueTasks.map((task) => (
                            <Link
                              key={task.id}
                              href="/tasks"
                              className="block border-b border-rose-100 pb-3 last:border-0 last:pb-0"
                            >
                              <p className="truncate text-xs font-semibold text-rose-900">
                                {task.title}
                              </p>

                              <p className="mt-1 text-[10px] text-rose-600">
                                Due {formatDate(task.dueDate)}
                              </p>
                            </Link>
                          ))}
                        </div>

                        <Link
                          href="/tasks"
                          className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:text-rose-900"
                        >
                          Review overdue tasks
                          <ArrowRight size={13} />
                        </Link>
                      </section>
                    )}

                    {/* Workspace team */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <PanelHeading
                          eyebrow="People"
                          title="Workspace team"
                          description={`${workspaceMemberCount || 0} ${
                            workspaceMemberCount === 1
                              ? "member"
                              : "members"
                          } in this workspace`}
                        />

                        <Users
                          size={18}
                          className="shrink-0 text-indigo-500"
                        />
                      </div>

                      {visibleMembers.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 px-3 py-5 text-center text-xs text-slate-400">
                          Workspace member details are unavailable.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {visibleMembers.map((member) => {
                            const memberId = getId(
                              member?.userId ||
                                member?._id ||
                                member?.id
                            );

                            const name =
                              member?.name ||
                              member?.email ||
                              "Workspace member";

                            return (
                              <div
                                key={memberId || name}
                                className="flex min-w-0 items-center gap-3"
                              >
                                <Avatar
                                  name={name}
                                  size="small"
                                />

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold text-slate-800">
                                    {name}
                                  </p>

                                  <p className="mt-0.5 text-[10px] capitalize text-slate-400">
                                    {member?.workspaceRole || "Member"}
                                  </p>
                                </div>

                                {memberId === userId && (
                                  <span className="rounded-full bg-indigo-50 px-2 py-1 text-[9px] font-bold text-indigo-600">
                                    You
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <Link
                        href="/teams"
                        className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Users size={14} />
                        View team
                        <ArrowUpRight size={13} />
                      </Link>
                    </section>

                    {/* Workspace permissions */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <Users size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-800">
                            Workspace access
                          </p>

                          <p className="mt-0.5 text-xs capitalize text-slate-400">
                            Your role: {workspaceRole}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-xs leading-5 text-slate-500">
                        Your workspace role determines which team and project actions are available to you.
                      </p>

                      <Link
                        href="/workspaces"
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        Workspace settings
                        <ArrowRight size={13} />
                      </Link>
                    </section>
                  </aside>
                </div>
              </>
            )}

            <footer className="py-8 text-center text-[11px] text-slate-400">
              TaskFlow <span className="mx-1">·</span> Stay focused. Keep moving.
            </footer>
          </div>
        </div>
      </section>
    </main>
  );
}