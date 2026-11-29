"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  UserPlus,
  Users,
  ShieldCheck,
  Crown,
  Mail,
  X,
  CheckCircle2,
  Clock3,
  ChevronDown,
  RefreshCw,
  UserRound,
  Send,
  AlertCircle,
  BriefcaseBusiness,
  UserCheck,
} from "lucide-react";

import Sidebar from "../component/Sidebar";
import Sidebarmob from "../component/Sidebarmob";

const roleLabels = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};

const roleStyles = {
  owner: "border-amber-200 bg-amber-50 text-amber-700",
  admin: "border-indigo-200 bg-indigo-50 text-indigo-700",
  member: "border-slate-200 bg-slate-100 text-slate-600",
};

function normalizeRole(role) {
  const normalized = String(role || "member").toLowerCase();

  return ["owner", "admin", "member"].includes(normalized)
    ? normalized
    : "member";
}

function getInitials(name = "") {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || data.message || "Something went wrong."
    );
  }

  return data;
}

function Avatar({ name }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700">
      {getInitials(name)}
    </div>
  );
}

function RoleBadge({ role }) {
  const normalized = normalizeRole(role);

  const Icon =
    normalized === "owner"
      ? Crown
      : normalized === "admin"
      ? ShieldCheck
      : UserRound;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
        roleStyles[normalized]
      }`}
    >
      <Icon size={12} />
      {roleLabels[normalized]}
    </span>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "unknown").toLowerCase();

  const styles =
    normalized === "pending"
      ? "bg-amber-50 text-amber-700"
      : normalized === "accepted"
      ? "bg-emerald-50 text-emerald-700"
      : normalized === "declined"
      ? "bg-rose-50 text-rose-700"
      : "bg-slate-100 text-slate-600";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${styles}`}
    >
      {normalized}
    </span>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "indigo",
}) {
  const tones = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function EmptyState({
  title,
  description,
  action,
  actionLabel,
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Users size={24} />
      </div>

      <h3 className="text-sm font-bold text-slate-800">
        {title}
      </h3>

      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>

      {action && (
        <button
          type="button"
          onClick={action}
          className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          {actionLabel || "Try again"}
        </button>
      )}
    </div>
  );
}

export default function TeamPage() {
  const [workspace, setWorkspace] = useState(null);
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [currentRole, setCurrentRole] = useState("member");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");
  const [invitationError, setInvitationError] = useState("");
  const [notice, setNotice] = useState("");

  const [activeTab, setActiveTab] = useState("members");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [invitationFilter, setInvitationFilter] = useState("all");

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [usernameQuery, setUsernameQuery] = useState("");
  const [userResults, setUserResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [inviteRole, setInviteRole] = useState("member");
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [userSearchError, setUserSearchError] = useState("");
  const [revokingId, setRevokingId] = useState("");

  const canManageInvitations = ["owner", "admin"].includes(
    currentRole
  );

  const canInviteAdmin = currentRole === "owner";

  const loadTeam = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setPageError("");
    setInvitationError("");

    try {
      // Resolve the user's currently selected workspace first.
      const workspaceData = await readJson(
        await fetch("/api/workspaces", {
          cache: "no-store",
        })
      );

      const activeWorkspaceId = workspaceData.activeWorkspaceId;

      const workspaces = Array.isArray(workspaceData.workspaces)
        ? workspaceData.workspaces
        : [];

      const activeWorkspace = workspaces.find((item) => {
        const id = item._id?.toString?.() || item.id || item._id;

        return (
          String(id || "") === String(activeWorkspaceId || "")
        );
      });

      if (!activeWorkspaceId || !activeWorkspace) {
        throw new Error(
          "Your active workspace could not be found. Open Workspaces and select a workspace first."
        );
      }

      const role = normalizeRole(
        activeWorkspace.role || activeWorkspace.workspaceRole
      );

      const workspaceName = activeWorkspace.name || "Workspace";

      const resolvedWorkspace = {
        id: String(activeWorkspaceId),
        name: workspaceName,
        role,
      };

      // Member list and sent invitations are loaded from their APIs.
      const memberData = await readJson(
        await fetch("/api/workspaces/members", {
          cache: "no-store",
        })
      );

      const memberList = Array.isArray(memberData.members)
        ? memberData.members
        : [];

      if (
        memberData.workspaceId &&
        String(memberData.workspaceId) !==
          String(activeWorkspaceId)
      ) {
        throw new Error(
          "The member list belongs to a different workspace. Refresh and try again."
        );
      }

      let invitationList = [];

      if (role !== "member") {
        try {
          const invitationData = await readJson(
            await fetch(
              `/api/invitations?workspaceId=${encodeURIComponent(
                activeWorkspaceId
              )}`,
              { cache: "no-store" }
            )
          );

          invitationList = Array.isArray(
            invitationData.invitations
          )
            ? invitationData.invitations
            : [];
        } catch (error) {
          setInvitationError(
            error.message || "Unable to load invitations."
          );
        }
      }

      setWorkspace(resolvedWorkspace);
      setCurrentRole(role);
      setMembers(memberList);
      setInvitations(invitationList);
    } catch (error) {
      setPageError(
        error.message || "Unable to load your workspace team."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  // Search existing TaskFlow accounts by username.
  useEffect(() => {
    if (
      !showInviteModal ||
      !workspace?.id ||
      selectedUser
    ) {
      return undefined;
    }

    const query = usernameQuery.trim().toLowerCase();

    if (query.length < 2) {
      setUserResults([]);
      setUserSearchError("");
      setSearchingUsers(false);

      return undefined;
    }

    const controller = new AbortController();

    const timeoutId = window.setTimeout(async () => {
      setSearchingUsers(true);
      setUserSearchError("");

      try {
        const response = await fetch(
          `/api/workspaces/${encodeURIComponent(
            workspace.id
          )}/users/search?q=${encodeURIComponent(query)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await readJson(response);

        setUserResults(
          Array.isArray(data.users) ? data.users : []
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          setUserResults([]);
          setUserSearchError(
            error.message || "Unable to search for users."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchingUsers(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    showInviteModal,
    workspace?.id,
    usernameQuery,
    selectedUser,
  ]);

  const pendingInvitations = useMemo(
    () =>
      invitations.filter(
        (item) =>
          String(item.status).toLowerCase() === "pending"
      ),
    [invitations]
  );

  const adminCount = useMemo(
    () =>
      members.filter((member) =>
        ["owner", "admin"].includes(
          normalizeRole(member.workspaceRole)
        )
      ).length,
    [members]
  );

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return members.filter((member) => {
      const role = normalizeRole(member.workspaceRole);

      const matchesRole =
        roleFilter === "all" || role === roleFilter;

      const matchesSearch =
        !query ||
        [
          member.name,
          member.email,
          member.workspaceRole,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      return matchesRole && matchesSearch;
    });
  }, [members, roleFilter, search]);

  const filteredInvitations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return invitations.filter((invitation) => {
      const status = String(
        invitation.status || ""
      ).toLowerCase();

      const matchesStatus =
        invitationFilter === "all" ||
        status === invitationFilter;

      const matchesSearch =
        !query ||
        [
          invitation.invitedUsername,
          invitation.inviterUsername,
          invitation.role,
          status,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [invitations, invitationFilter, search]);

  function openInviteModal() {
    setUsernameQuery("");
    setUserResults([]);
    setSelectedUser(null);
    setInviteRole("member");
    setUserSearchError("");
    setShowInviteModal(true);
  }

  function closeInviteModal() {
    setShowInviteModal(false);
    setSelectedUser(null);
    setUsernameQuery("");
    setUserResults([]);
  }

  async function handleSendInvitation(event) {
    event.preventDefault();

    if (
      !workspace?.id ||
      !selectedUser?._id ||
      !canManageInvitations
    ) {
      return;
    }

    setSendingInvite(true);
    setUserSearchError("");

    try {
      const response = await fetch(
        `/api/invitations?workspaceId=${encodeURIComponent(
          workspace.id
        )}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            invitedUserId: String(selectedUser._id),
            role: canInviteAdmin ? inviteRole : "member",
          }),
        }
      );

      await readJson(response);

      closeInviteModal();
      setNotice("Invitation sent successfully.");

      await loadTeam({ silent: true });
    } catch (error) {
      setUserSearchError(
        error.message || "Unable to send invitation."
      );
    } finally {
      setSendingInvite(false);
    }
  }

  async function handleRevokeInvitation(invitation) {
    const invitationId = invitation._id;

    if (
      !workspace?.id ||
      !invitationId ||
      String(invitation.status).toLowerCase() !== "pending"
    ) {
      return;
    }

    // The backend remains the source of truth for permissions.
    const permitted =
      currentRole === "owner" ||
      (currentRole === "admin" &&
        normalizeRole(invitation.role) === "member");

    if (!permitted) return;

    setRevokingId(String(invitationId));
    setInvitationError("");

    try {
      const response = await fetch(
        `/api/invitations/${encodeURIComponent(
          invitationId
        )}/revoke?workspaceId=${encodeURIComponent(
          workspace.id
        )}`,
        {
          method: "POST",
        }
      );

      await readJson(response);

      setNotice("Invitation revoked.");

      await loadTeam({ silent: true });
    } catch (error) {
      setInvitationError(
        error.message || "Unable to revoke invitation."
      );
    } finally {
      setRevokingId("");
    }
  }

  useEffect(() => {
    if (!notice) return undefined;

    const timeoutId = window.setTimeout(
      () => setNotice(""),
      2800
    );

    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  return (
    <main className="flex h-dvh w-full overflow-hidden bg-[#f7f8fc] text-slate-800">
      {/* Desktop sidebar */}
      <div className="hidden shrink-0 lg:block">
        <Sidebar active="team" />
      </div>

      {/* Mobile sidebar */}
      <div className="lg:hidden">
        <Sidebarmob active="team" />
      </div>

      <section className="ml-[76px] flex min-w-0 flex-1 flex-col overflow-hidden lg:ml-0">
        {/* Header */}
        <header className="flex min-h-[76px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7 lg:px-9">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-400">
              Workspace / Team
            </p>

            <h1 className="mt-1 truncate text-lg font-bold text-slate-900 sm:text-xl">
              Team
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {workspace && (
              <span className="hidden max-w-56 truncate rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 sm:inline-flex">
                {workspace.name}
              </span>
            )}

            {canManageInvitations && (
              <button
                type="button"
                onClick={openInviteModal}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:px-4"
              >
                <UserPlus size={16} />

                <span className="hidden sm:inline">
                  Invite people
                </span>

                <span className="sm:hidden">Invite</span>
              </button>
            )}
          </div>
        </header>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto scrollbar-hide px-4 py-6 sm:px-7 lg:px-9 lg:py-8">
          <div className="mx-auto max-w-[1450px]">
            {/* Page heading */}
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-indigo-600">
                  <BriefcaseBusiness size={14} />

                  <span>{workspace?.name || "Your workspace"}</span>

                  {workspace && (
                    <span className="rounded-full bg-indigo-50 px-2 py-1 capitalize">
                      {roleLabels[currentRole]}
                    </span>
                  )}
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Better work happens together.
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  Manage the people who belong to this workspace
                  and keep invitations in one place.
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadTeam({ silent: true })}
                disabled={loading || refreshing}
                className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin" : ""}
                />

                Refresh
              </button>
            </div>

            {/* Loading, error and page content */}
            {pageError ? (
              <div className="rounded-2xl border border-rose-200 bg-white">
                <EmptyState
                  title="We couldn't load your team"
                  description={pageError}
                  action={() => loadTeam()}
                  actionLabel="Try again"
                />
              </div>
            ) : loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
                  />
                ))}

                <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white sm:col-span-3" />
              </div>
            ) : (
              <>
                {/* Summary cards */}
                <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <MetricCard
                    label="Workspace members"
                    value={members.length}
                    detail="People currently in this workspace"
                    icon={Users}
                    tone="indigo"
                  />

                  <MetricCard
                    label="Owners & admins"
                    value={adminCount}
                    detail="Members with workspace management roles"
                    icon={ShieldCheck}
                    tone="emerald"
                  />

                  <MetricCard
                    label="Pending invitations"
                    value={
                      canManageInvitations
                        ? pendingInvitations.length
                        : "—"
                    }
                    detail={
                      canManageInvitations
                        ? "Waiting for a response"
                        : "Available to workspace managers"
                    }
                    icon={Clock3}
                    tone="amber"
                  />
                </div>

                {/* People and access */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        People & access
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {activeTab === "members"
                          ? "Everyone who currently belongs to this workspace."
                          : "Track invitations sent to existing TaskFlow accounts."}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="relative flex-1 sm:w-64">
                        <Search
                          size={16}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="search"
                          value={search}
                          onChange={(event) =>
                            setSearch(event.target.value)
                          }
                          placeholder={
                            activeTab === "members"
                              ? "Search members..."
                              : "Search invitations..."
                          }
                          aria-label="Search team"
                          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-base outline-none transition focus:border-indigo-400 focus:bg-white sm:text-sm"
                        />
                      </div>

                      {activeTab === "members" ? (
                        <div className="relative">
                          <select
                            value={roleFilter}
                            onChange={(event) =>
                              setRoleFilter(event.target.value)
                            }
                            aria-label="Filter members by role"
                            className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 sm:w-36"
                          >
                            <option value="all">All roles</option>
                            <option value="owner">Owner</option>
                            <option value="admin">Admin</option>
                            <option value="member">Member</option>
                          </select>

                          <ChevronDown
                            size={14}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                        </div>
                      ) : (
                        <div className="relative">
                          <select
                            value={invitationFilter}
                            onChange={(event) =>
                              setInvitationFilter(event.target.value)
                            }
                            aria-label="Filter invitations by status"
                            className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 sm:w-40"
                          >
                            <option value="all">All statuses</option>
                            <option value="pending">Pending</option>
                            <option value="accepted">Accepted</option>
                            <option value="declined">Declined</option>
                            <option value="revoked">Revoked</option>
                            <option value="expired">Expired</option>
                          </select>

                          <ChevronDown
                            size={14}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex gap-5 border-b border-slate-100 px-5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("members");
                        setSearch("");
                      }}
                      className={`relative flex items-center gap-2 py-4 text-sm font-semibold ${
                        activeTab === "members"
                          ? "text-indigo-600"
                          : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      Members

                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                          activeTab === "members"
                            ? "bg-indigo-50 text-indigo-600"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {members.length}
                      </span>

                      {activeTab === "members" && (
                        <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-indigo-600" />
                      )}
                    </button>

                    {canManageInvitations && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("invitations");
                          setSearch("");
                        }}
                        className={`relative flex items-center gap-2 py-4 text-sm font-semibold ${
                          activeTab === "invitations"
                            ? "text-indigo-600"
                            : "text-slate-400 hover:text-slate-700"
                        }`}
                      >
                        Invitations

                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                            activeTab === "invitations"
                              ? "bg-indigo-50 text-indigo-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {pendingInvitations.length} pending
                        </span>

                        {activeTab === "invitations" && (
                          <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-indigo-600" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Members tab */}
                  {activeTab === "members" ? (
                    filteredMembers.length === 0 ? (
                      <EmptyState
                        title={
                          members.length === 0
                            ? "No workspace members yet"
                            : "No matching members"
                        }
                        description={
                          members.length === 0
                            ? "Members will appear here when they join this workspace."
                            : "Try another search or role filter."
                        }
                        action={
                          members.length > 0
                            ? () => {
                                setSearch("");
                                setRoleFilter("all");
                              }
                            : undefined
                        }
                        actionLabel="Clear filters"
                      />
                    ) : (
                      <>
                        <div className="hidden grid-cols-[minmax(220px,1.6fr)_1fr_1fr] gap-4 bg-slate-50/80 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid">
                          <span>Member</span>
                          <span>Workspace role</span>
                          <span>Account email</span>
                        </div>

                        {filteredMembers.map((member) => (
                          <div
                            key={member.userId}
                            className="grid grid-cols-1 gap-3 border-b border-slate-100 px-5 py-4 last:border-0 md:grid-cols-[minmax(220px,1.6fr)_1fr_1fr] md:items-center md:gap-4"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <Avatar name={member.name} />

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">
                                  {member.name || "Workspace member"}
                                </p>

                                <p className="mt-1 truncate text-xs text-slate-400">
                                  {member.email || "No email available"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-400 md:hidden">
                                Role:
                              </span>

                              <RoleBadge role={member.workspaceRole} />
                            </div>

                            <div className="truncate text-xs text-slate-500">
                              <span className="mr-1 text-slate-400 md:hidden">
                                Email:
                              </span>

                              {member.email || "—"}
                            </div>
                          </div>
                        ))}
                      </>
                    )
                  ) : (
                    <>
                      {invitationError && (
                        <div className="m-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                          <AlertCircle
                            size={16}
                            className="mt-0.5 shrink-0"
                          />

                          <span>{invitationError}</span>
                        </div>
                      )}

                      {filteredInvitations.length === 0 ? (
                        <EmptyState
                          title={
                            invitations.length === 0
                              ? "No invitations yet"
                              : "No matching invitations"
                          }
                          description={
                            invitations.length === 0
                              ? "Invitations you send to existing TaskFlow users will appear here."
                              : "Try changing the status filter or search term."
                          }
                          action={
                            invitations.length > 0
                              ? () => {
                                  setSearch("");
                                  setInvitationFilter("all");
                                }
                              : canManageInvitations
                              ? openInviteModal
                              : undefined
                          }
                          actionLabel={
                            invitations.length > 0
                              ? "Clear filters"
                              : "Invite a person"
                          }
                        />
                      ) : (
                        <>
                          <div className="hidden grid-cols-[minmax(180px,1.5fr)_1fr_1fr_1fr_100px] gap-4 bg-slate-50/80 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 md:grid">
                            <span>Account</span>
                            <span>Role</span>
                            <span>Status</span>
                            <span>Sent</span>
                            <span />
                          </div>

                          {filteredInvitations.map((invitation) => {
                            const status = String(
                              invitation.status || "unknown"
                            ).toLowerCase();

                            const canRevoke =
                              status === "pending" &&
                              (currentRole === "owner" ||
                                (currentRole === "admin" &&
                                  normalizeRole(invitation.role) ===
                                    "member"));

                            const rowKey =
                              invitation._id ||
                              `${invitation.invitedUserId}-${invitation.createdAt}`;

                            return (
                              <div
                                key={rowKey}
                                className="grid grid-cols-1 gap-3 border-b border-slate-100 px-5 py-4 last:border-0 md:grid-cols-[minmax(180px,1.5fr)_1fr_1fr_1fr_100px] md:items-center md:gap-4"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                    <Mail size={17} />
                                  </div>

                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-800">
                                      {invitation.invitedUsername ||
                                        "TaskFlow user"}
                                    </p>

                                    <p className="mt-1 truncate text-xs text-slate-400">
                                      Invited by{" "}
                                      {invitation.inviterUsername ||
                                        "workspace manager"}
                                    </p>
                                  </div>
                                </div>

                                <div>
                                  <span className="text-xs font-semibold capitalize text-slate-600">
                                    {normalizeRole(invitation.role)}
                                  </span>
                                </div>

                                <div>
                                  <StatusBadge status={status} />
                                </div>

                                <div className="text-xs text-slate-500">
                                  <span className="mr-1 text-slate-400 md:hidden">
                                    Sent:
                                  </span>

                                  {formatDate(invitation.createdAt)}
                                </div>

                                <div className="flex items-center justify-between gap-2 md:justify-end">
                                  {canRevoke ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRevokeInvitation(invitation)
                                      }
                                      disabled={
                                        revokingId ===
                                        String(invitation._id)
                                      }
                                      className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                                    >
                                      {revokingId ===
                                      String(invitation._id)
                                        ? "Revoking…"
                                        : "Revoke"}
                                    </button>
                                  ) : (
                                    <span className="text-xs text-slate-400">
                                      {status === "pending"
                                        ? "Managed by owner"
                                        : "History"}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </>
                      )}
                    </>
                  )}

                  {/* Footer */}
                  <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-400">
                      {activeTab === "members"
                        ? `Showing ${filteredMembers.length} of ${members.length} workspace members`
                        : `${filteredInvitations.length} of ${invitations.length} invitation records · ${pendingInvitations.length} pending`}
                    </p>

                    <span className="text-xs font-medium capitalize text-slate-500">
                      Your role: {roleLabels[currentRole]}
                    </span>
                  </div>
                </section>

                {/* Workspace role information */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <ShieldCheck size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Workspace roles
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Owners manage the workspace and can invite
                        admins or members. Admins can invite members.
                        Members can collaborate but cannot manage
                        workspace invitations.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            <footer className="py-8 text-center text-xs text-slate-400">
              TaskFlow © 2026. Better work happens together.
            </footer>
          </div>
        </div>
      </section>

      {/* Invite modal */}
      {showInviteModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeInviteModal();
            }
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <UserPlus size={20} />
                </div>

                <h3 className="text-xl font-bold text-slate-900">
                  Invite a teammate
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Find an existing TaskFlow account by username.
                </p>
              </div>

              <button
                type="button"
                onClick={closeInviteModal}
                disabled={sendingInvite}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close invite dialog"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSendInvitation}
              className="space-y-5"
            >
              {!selectedUser ? (
                <div>
                  <label
                    htmlFor="team-user-search"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Search username
                  </label>

                  <div className="relative">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="team-user-search"
                      value={usernameQuery}
                      onChange={(event) =>
                        setUsernameQuery(
                          event.target.value.replace(
                            /[^a-zA-Z0-9_]/g,
                            ""
                          )
                        )
                      }
                      placeholder="Start typing a username…"
                      autoComplete="off"
                      className="h-12 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-base outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 sm:text-sm"
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-400">
                    Enter at least 2 characters. Only existing
                    TaskFlow users can be invited.
                  </p>

                  {searchingUsers && (
                    <p className="mt-3 text-xs font-medium text-slate-500">
                      Searching accounts…
                    </p>
                  )}

                  {userSearchError && (
                    <p
                      role="alert"
                      className="mt-3 text-xs font-medium text-rose-600"
                    >
                      {userSearchError}
                    </p>
                  )}

                  {!searchingUsers &&
                    usernameQuery.trim().length >= 2 &&
                    !userSearchError &&
                    userResults.length === 0 && (
                      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                        No eligible accounts found for this
                        username.
                      </p>
                    )}

                  {userResults.length > 0 && (
                    <div className="mt-3 max-h-56 space-y-2 overflow-y-auto">
                      {userResults.map((user) => (
                        <button
                          key={user._id}
                          type="button"
                          onClick={() => {
                            setSelectedUser(user);
                            setUserSearchError("");
                          }}
                          className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50"
                        >
                          <Avatar
                            name={user.name || user.username}
                          />

                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-800">
                              {user.name || user.username}
                            </span>

                            <span className="mt-0.5 block truncate text-xs text-slate-400">
                              @{user.username}
                            </span>
                          </span>

                          <UserCheck
                            size={16}
                            className="text-indigo-600"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
                  <Avatar
                    name={
                      selectedUser.name || selectedUser.username
                    }
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {selectedUser.name || selectedUser.username}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      @{selectedUser.username}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUser(null);
                      setUserResults([]);
                    }}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white"
                    aria-label="Choose a different user"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {selectedUser && (
                <div>
                  <label
                    htmlFor="team-invite-role"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Workspace role
                  </label>

                  <select
                    id="team-invite-role"
                    value={inviteRole}
                    onChange={(event) =>
                      setInviteRole(event.target.value)
                    }
                    disabled={!canInviteAdmin}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-base outline-none focus:border-indigo-500 sm:text-sm disabled:bg-slate-50"
                  >
                    <option value="member">Member</option>

                    {canInviteAdmin && (
                      <option value="admin">Admin</option>
                    )}
                  </select>

                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    {canInviteAdmin
                      ? "As the workspace owner, you can invite an admin or member."
                      : "Admins can invite members only."}
                  </p>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeInviteModal}
                  disabled={sendingInvite}
                  className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={!selectedUser || sendingInvite}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={15} />

                  {sendingInvite
                    ? "Sending…"
                    : "Send invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[150] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-xl"
        >
          <CheckCircle2
            size={18}
            className="shrink-0 text-emerald-600"
          />

          {notice}
        </div>
      )}
    </main>
  );
}