"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  CircleHelp,
  FolderKanban,
  Layers3,
  ListTodo,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

const categories = [
  { id: "all", label: "All topics" },
  { id: "workspaces", label: "Workspaces" },
  { id: "projects", label: "Projects" },
  { id: "tasks", label: "Tasks" },
  { id: "team", label: "Team & invitations" },
  { id: "roles", label: "Roles & permissions" },
  { id: "account", label: "Account settings" },
  { id: "troubleshooting", label: "Troubleshooting" },
];

const gettingStarted = [
  {
    number: "01",
    title: "Choose a workspace",
    description: "Start with your default workspace or create another.",
    icon: Layers3,
  },
  {
    number: "02",
    title: "Bring in your team",
    description: "Invite people who already have a TaskFlow account.",
    icon: Users,
  },
  {
    number: "03",
    title: "Create a project",
    description: "Choose the workspace members who should take part.",
    icon: FolderKanban,
  },
  {
    number: "04",
    title: "Add the tasks",
    description: "Set an owner, priority and due date for each task.",
    icon: ListTodo,
  },
];

const articles = [
  {
    id: "create-workspace",
    category: "workspaces",
    title: "Create a workspace",
    summary: "Make a separate space for another team or area of work.",
    keywords: "new workspace add create name team",
    href: "/workspaces",
    linkLabel: "Open Workspaces",
    steps: [
      "Open Workspaces from the app sidebar.",
      "Select Create workspace.",
      "Enter a name between 1 and 50 characters.",
      "Select Create workspace. The new workspace will appear in your workspace list.",
    ],
    note: "Every account starts with a default workspace. On the Free plan, you can own up to four workspaces. An active Pro subscription removes that owned-workspace limit.",
  },
  {
    id: "switch-workspace",
    category: "workspaces",
    title: "Switch between workspaces",
    summary: "Change which workspace supplies your projects and team data.",
    keywords: "active select change switch current workspace",
    href: "/workspaces",
    linkLabel: "Open Workspaces",
    steps: [
      "Open Workspaces from the sidebar.",
      "Find the workspace you want to use.",
      "Select Switch workspace on its card.",
      "TaskFlow reloads the app so the pages show data from the newly active workspace.",
    ],
    note: "Projects and workspace tasks are scoped to the active workspace. Personal tasks remain associated with your account.",
  },
  {
    id: "rename-delete-workspace",
    category: "workspaces",
    title: "Rename or delete a workspace",
    summary: "Manage the name and lifetime of a workspace you own.",
    keywords: "edit remove destroy manage workspace settings default",
    href: "/workspaces",
    linkLabel: "Manage workspaces",
    steps: [
      "Open Workspaces and select Manage workspace on the workspace you want to update.",
      "To rename it, open the workspace settings, change its name and save. Names must be 1–50 characters.",
      "To delete it, use the workspace delete action and confirm the prompt.",
      "After deletion, TaskFlow returns you to the Workspaces page.",
    ],
    note: "Only the workspace owner can rename or delete it. The default workspace cannot be deleted.",
  },
  {
    id: "workspace-member-limit",
    category: "workspaces",
    title: "Workspace member limits",
    summary: "Understand the current invitation limit before adding people.",
    keywords: "free pro seats member count capacity pending invite limit four",
    href: "/team",
    linkLabel: "Open Team",
    steps: [
      "A workspace can currently have up to four members in total, including its owner.",
      "Pending invitations reserve a place and count towards that limit.",
      "If the limit is reached, revoke an invitation that is no longer needed or remove an eligible member before inviting someone else.",
    ],
    note: "The current invitation flow enforces the four-person limit for every workspace, including Pro workspaces. This is the behavior implemented by the invitation code today.",
  },
  {
    id: "create-project",
    category: "projects",
    title: "Create a project",
    summary: "Set up a project and choose which workspace members should be part of it.",
    keywords: "new project create title description category priority deadline color team members",
    href: "/projects",
    linkLabel: "Open Projects",
    steps: [
      "Make sure the workspace you want is active, then open Projects.",
      "Select New project.",
      "Enter a project name. A name is required and can be up to 100 characters.",
      "Add any description, category, priority, deadline and project color you need.",
      "Select workspace members who should work on the project, then create it.",
    ],
    note: "You automatically become the project owner. People selected from the workspace are added to the project with the Member role. A project description can be up to 2,000 characters.",
  },
  {
    id: "edit-archive-project",
    category: "projects",
    title: "Edit, archive or restore a project",
    summary: "Update project details or move completed work out of the active list.",
    keywords: "update modify archive restore unarchive deadline priority color members",
    href: "/projects",
    linkLabel: "Open Projects",
    steps: [
      "Open Projects and find the project.",
      "Open its project menu or details to find the available actions.",
      "Choose Edit to update the project information or its selected members.",
      "Choose Archive to move it into the Archived filter. Use Restore to return it to the active project list.",
    ],
    note: "Project owners and project admins can edit or archive/restore a project. If you remove a project member who still has assigned tasks, first reassign or unassign those tasks.",
  },
  {
    id: "delete-project",
    category: "projects",
    title: "Delete a project",
    summary: "Permanently remove a project and the tasks that belong to it.",
    keywords: "remove permanently delete project tasks owner confirmation",
    href: "/projects",
    linkLabel: "Open Projects",
    steps: [
      "Open Projects and find the project you want to remove.",
      "Open the project menu and choose Delete.",
      "Read the confirmation prompt and confirm only when you are sure.",
    ],
    note: "Only the project owner can delete a project. Deleting a project also deletes its associated tasks. This action cannot be undone from the project page.",
  },
  {
    id: "project-status",
    category: "projects",
    title: "Understand project status",
    summary: "See how TaskFlow works out whether a project has started or finished.",
    keywords: "not started in progress completed task status progress project overview",
    href: "/projects",
    linkLabel: "Open Projects",
    steps: [
      "A project with no tasks, or with tasks that are all To do, is shown as Not started.",
      "A project is In progress when at least one task has moved forward but the project is not fully complete.",
      "A project is Completed when all of its tasks are Completed.",
      "Archived is a separate project state that you can view using the Archived filter.",
    ],
    note: "Project status is derived from the statuses of its tasks; it is not a separate progress value that you set manually.",
  },
  {
    id: "create-task",
    category: "tasks",
    title: "Create a personal or project task",
    summary: "Choose where the task belongs, then add the details needed to move it forward.",
    keywords: "new task create personal no project project task title description assign priority due date",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Open My tasks and select Create task.",
      "Enter a task title. Add a description if more detail will help.",
      "Under Project, choose No Project (Personal) or select a project you can create tasks in.",
      "For a project task, choose an assignee from that project's members. Personal tasks are assigned to you automatically.",
      "Choose a priority and optional due date, then select Create task.",
    ],
    note: "New tasks start with the To do status. Only project owners and project admins can create tasks inside a project. A project task must be assigned to a member of that project when it is created.",
  },
  {
    id: "task-priority-status",
    category: "tasks",
    title: "Change task status or priority",
    summary: "Keep the task list up to date as work progresses.",
    keywords: "todo to do in progress complete completed low medium high urgent status priority",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Open My tasks and select the task you want to update, or use its Status control in the list.",
      "Choose To do, In progress or Completed for the status.",
      "To change priority, open the task details and edit the task if you have permission.",
      "Choose Low, Medium, High or Urgent as the priority.",
    ],
    note: "Project owners and admins can manage task details and status. A project Member can change the status only on tasks assigned to them. Personal tasks can be managed by the person who created them.",
  },
  {
    id: "overdue-tasks",
    category: "tasks",
    title: "Find overdue tasks",
    summary: "See tasks whose due dates have passed and that are not complete.",
    keywords: "late deadline due date overdue filter past date",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Open My tasks.",
      "Choose the Overdue filter to narrow the list.",
      "Open a task to review its due date and update its status or details if your role allows it.",
    ],
    note: "TaskFlow marks a task Overdue automatically when its due date is earlier than today and its status is not Completed. A completed task is not treated as overdue.",
  },
  {
    id: "filter-search-tasks",
    category: "tasks",
    title: "Search and filter your tasks",
    summary: "Narrow the task list to the work you need to look at.",
    keywords: "filter search all tasks personal project tasks to do in progress completed overdue",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Open My tasks.",
      "Use the search field to find a task by its title or related details.",
      "Choose All tasks, Personal or Project tasks to narrow the type of work.",
      "Choose To do, In progress, Completed or Overdue to focus on a status.",
      "Clear the search text or return to All tasks when you want to see a wider list.",
    ],
  },
  {
    id: "delete-task",
    category: "tasks",
    title: "Delete a task",
    summary: "Remove a task you no longer need.",
    keywords: "delete remove task personal project permission creator owner admin",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Open My tasks and choose the task you want to remove.",
      "Open Manage task and choose Delete if that action is available to you.",
      "Review the confirmation prompt before deleting the task.",
    ],
    note: "You can delete a Personal task you created. Project tasks can be deleted by project Owners and Admins.",
  },
  {
    id: "assign-unassign-task",
    category: "tasks",
    title: "Assign, reassign or unassign a project task",
    summary: "Change who is responsible for a task in a project.",
    keywords: "assignee assignment assigned unassigned reassign owner admin teammate member",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Open My tasks or open the task from its project.",
      "Open the task details and choose Edit, if you are a project owner or project admin.",
      "Use the assignee field to choose another member of that project, or choose Unassigned.",
      "Save the changes.",
    ],
    note: "Only project owners and admins can reassign project tasks. Personal tasks cannot be reassigned. A project task can be unassigned after it has been created.",
  },
  {
    id: "move-task",
    category: "tasks",
    title: "Move a task between Personal and a project",
    summary: "Move a personal task into a project or move a project task back to Personal.",
    keywords: "move transfer convert personal project task destination",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Open the task from My tasks.",
      "To move a personal task into a project, choose a non-archived destination project where you are the project owner or admin.",
      "To move a project task to Personal, use Move to Personal if you are that project's owner or admin.",
      "After the move, the person who performs it becomes the task's assignee.",
    ],
    note: "Moving a task directly from one project to another is not supported yet. You can move between Personal and a project only when the permission checks allow it.",
  },
  {
    id: "invite-user",
    category: "team",
    title: "Invite someone to your workspace",
    summary: "Find an existing TaskFlow account and send a workspace invitation.",
    keywords: "invite invitation add people username existing account admin member",
    href: "/team",
    linkLabel: "Open Team",
    steps: [
      "Open Team in the active workspace and choose Invite people.",
      "Search for the person's TaskFlow username. The search needs at least two characters.",
      "Select the correct account and choose the invitation role when that option is available.",
      "Send the invitation. You can check its status in the Invitations view.",
    ],
    note: "Invitations are for existing TaskFlow users; they are not email invitations. Workspace owners can invite Admins or Members. Workspace admins can invite Members only. Invitations expire after seven days.",
  },
  {
    id: "accept-decline-invite",
    category: "team",
    title: "Accept or decline an invitation",
    summary: "Respond to a workspace invitation sent to your TaskFlow account.",
    keywords: "received invitation accept decline join workspace pending",
    href: "/invitations",
    linkLabel: "Open Invitations",
    steps: [
      "Open Overview from the app sidebar.",
      "Select the notifications bell in the top-right header, then choose View invitations.",
      "Find the workspace invitation under Received invitations.",
      "Check the workspace name, inviter and role.",
      "Choose Accept to join the workspace or Decline if you do not want to join.",
    ],
    note: "An invitation expires seven days after it is sent. If it has expired, ask a workspace owner or admin to send a new invitation if space is available.",
  },
  {
    id: "manage-invitations",
    category: "team",
    title: "Review or revoke sent invitations",
    summary: "Check pending invitations and cancel ones that are no longer needed.",
    keywords: "sent invitation pending revoke cancel status expired accepted declined history",
    href: "/team",
    linkLabel: "Open Team",
    steps: [
      "Open Team in the workspace where the invitation was sent.",
      "Open the Invitations tab to review invitation records and their statuses.",
      "Find a pending invitation and select Revoke when you want to cancel it.",
    ],
    note: "Workspace owners can revoke pending invitations for Admins and Members. Workspace admins can revoke pending invitations for Members only. Revoking an invitation releases its reserved seat.",
  },
  {
    id: "workspace-roles",
    category: "roles",
    title: "Understand workspace roles",
    summary: "Know what Owners, Admins and Members can manage.",
    keywords: "owner admin member role permission workspace manage invite remove promote",
    href: "/team",
    linkLabel: "Open Team",
    steps: [
      "Owner: manages the workspace, can invite Admins or Members, can change member roles, and can remove Admins or Members.",
      "Admin: can invite Members and remove Members, but cannot change workspace roles or remove the Owner.",
      "Member: can collaborate in the workspace but cannot manage workspace invitations or member roles.",
      "The Owner cannot be removed or have their role changed. A user cannot remove themselves through the member-removal action.",
    ],
    note: "Workspace roles and project roles are separate. Being a workspace Admin does not automatically make someone a project Admin.",
  },
  {
    id: "project-roles",
    category: "roles",
    title: "Understand project roles and task permissions",
    summary: "See what a project Owner, Admin or Member can do with project work.",
    keywords: "project owner admin member assigned task permission create edit delete status",
    href: "/projects",
    linkLabel: "Open Projects",
    steps: [
      "The person who creates a project becomes its project Owner.",
      "Workspace members selected during project creation are added as project Members.",
      "Project Owners and Admins can create project tasks, manage task details and assignments, and change task statuses.",
      "Project Members can change the status only of tasks assigned to them.",
      "Only the project Owner can delete the project.",
    ],
    note: "The project creation form adds selected workspace members with the Member role. Workspace Admin status does not automatically grant project Admin permissions.",
  },
  {
    id: "account-settings",
    category: "account",
    title: "View account details and connected accounts",
    summary: "Find your profile information and available sign-in connections.",
    keywords: "setting settings profile name email user id google github connect account sign in",
    href: "/setting",
    linkLabel: "Open Setting",
    steps: [
      "Open Setting from the app sidebar.",
      "Profile Information shows your name, email address and TaskFlow User ID. These details are displayed here; the current page does not provide profile editing.",
      "Security & Connected Accounts shows your Google and GitHub connection status.",
      "Use Connect GitHub or Reconnect GitHub when you need to link or reconnect GitHub to your existing TaskFlow account.",
    ],
    note: "The Google connection button is disabled in the current settings UI, so Google cannot currently be connected from this page.",
  },
  {
    id: "missing-project-task",
    category: "troubleshooting",
    title: "A project or task is missing",
    summary: "Check the active workspace and the task or project filters first.",
    keywords: "cannot find missing disappeared project task archived filter personal workspace",
    href: "/workspaces",
    linkLabel: "Check Workspaces",
    steps: [
      "Check which workspace is active. Project lists and project tasks belong to the active workspace.",
      "If you are looking for a project, check the Archived filter as well as All projects.",
      "If you are looking for a task, check All tasks, Personal and Project tasks, then clear any search text or status filter.",
      "Make sure you still have access to the project or workspace that contains the item.",
    ],
  },
  {
    id: "cannot-invite-user",
    category: "troubleshooting",
    title: "I cannot find or invite someone",
    summary: "Check the username, account and workspace invitation capacity.",
    keywords: "invite search user not found username duplicate pending capacity full member limit",
    href: "/team",
    linkLabel: "Open Team",
    steps: [
      "Check that the person already has a TaskFlow account; invitations do not create accounts or send email invitations.",
      "Search using their TaskFlow username and enter at least two characters.",
      "Check whether the person is already a workspace member or already has a pending invitation.",
      "Check the workspace capacity. The current invitation flow allows four members including the Owner and counts pending invitations.",
      "Check your role: Members cannot send invitations, and Admins can invite Members only.",
    ],
  },
  {
    id: "cannot-remove-project-member",
    category: "troubleshooting",
    title: "I cannot remove someone from a project",
    summary: "A member may still own tasks assigned inside that project.",
    keywords: "remove project member assigned tasks reassign unassign blocked conflict",
    href: "/projects",
    linkLabel: "Open Projects",
    steps: [
      "Open the project and review its task list.",
      "Find tasks assigned to the member you want to remove.",
      "Reassign those tasks to another project member or set them to Unassigned.",
      "Edit the project members again and remove the person.",
    ],
    note: "TaskFlow prevents removing a project member while that person still has tasks assigned to them.",
  },
  {
    id: "cannot-update-task",
    category: "troubleshooting",
    title: "I cannot edit a task or change its status",
    summary: "Task permissions depend on whether it is Personal or belongs to a project.",
    keywords: "edit status disabled forbidden permission assignee member owner admin",
    href: "/tasks",
    linkLabel: "Open My tasks",
    steps: [
      "Check whether the task is Personal or belongs to a project.",
      "For a Personal task, only the person who created it can access and manage it.",
      "For a project task, Owners and Admins can manage task details and status.",
      "A project Member can change status only when the task is assigned to them. Members cannot edit the task's other details or reassign it.",
    ],
  },
];

function GuideArticle({ article }) {
  return (
    <details className="group rounded-xl border border-slate-200 bg-white transition-colors open:border-blue-200 open:shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-4 outline-none transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:px-5">
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-slate-800">
            {article.title}
          </span>
          <span className="mt-1 block text-xs leading-5 text-slate-500">
            {article.summary}
          </span>
        </span>
        <ChevronDown
          size={17}
          aria-hidden="true"
          className="shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>

      <div className="border-t border-slate-100 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
        <ol className="space-y-3">
          {article.steps.map((step, index) => (
            <li key={`${article.id}-${index}`} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold tabular-nums text-blue-700">
                {index + 1}
              </span>
              <p className="text-xs leading-6 text-slate-600 sm:text-sm">
                {step}
              </p>
            </li>
          ))}
        </ol>

        {article.note && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-100 bg-blue-50/60 px-3.5 py-3">
            <AlertCircle size={15} className="mt-0.5 shrink-0 text-blue-600" />
            <p className="text-xs leading-5 text-blue-900">{article.note}</p>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <Link
            href={article.href}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {article.linkLabel}
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </details>
  );
}

export default function HelpCenter() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredGroups = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return categories
      .filter((category) => category.id !== "all")
      .filter((category) => activeCategory === "all" || activeCategory === category.id)
      .map((category) => {
        const matches = articles.filter((article) => {
          if (article.category !== category.id) return false;
          if (!normalizedQuery) return true;

          const searchableText = [
            article.title,
            article.summary,
            article.keywords,
            article.note || "",
            category.label,
            ...article.steps,
          ]
            .join(" ")
            .toLowerCase();

          return searchableText.includes(normalizedQuery);
        });

        return { ...category, articles: matches };
      })
      .filter((group) => group.articles.length > 0);
  }, [query, activeCategory]);

  const resultCount = filteredGroups.reduce(
    (total, group) => total + group.articles.length,
    0
  );

  function clearFilters() {
    setQuery("");
    setActiveCategory("all");
  }

  return (
    <div className="mx-auto max-w-[1120px] space-y-8 pb-10">
      {/* INTRO + SEARCH */}
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-7 shadow-sm sm:px-8 sm:py-9">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-blue-600">
            <BookOpen size={13} />
            TaskFlow guides
          </p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            How can we help?
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Find clear instructions for setting up your workspace, organizing projects, managing tasks and working with your team.
          </p>
        </div>

        <div className="mt-6 max-w-3xl">
          <label htmlFor="help-search" className="sr-only">
            Search help articles
          </label>
          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="help-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search workspaces, tasks, invitations…"
              autoComplete="off"
              className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* GETTING STARTED */}
      {activeCategory === "all" && !query.trim() && (
        <section aria-labelledby="getting-started-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
                A quick start
              </p>
              <h2 id="getting-started-heading" className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                Set up your first team space
              </h2>
            </div>
            <span className="text-xs text-slate-400">Four simple steps</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {gettingStarted.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.number}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tabular-nums text-blue-600">
                      {item.number}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon size={16} />
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TOPIC FILTERS */}
      <section aria-label="Help topics" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">Browse by topic</h2>
          <p className="text-xs tabular-nums text-slate-400" aria-live="polite">
            {resultCount} {resultCount === 1 ? "guide" : "guides"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const selected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveCategory(category.id)}
                className={`min-h-9 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                  selected
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ARTICLES */}
      <section aria-label="Help articles" className="space-y-7">
        {filteredGroups.length > 0 ? (
          filteredGroups.map((group) => (
            <div key={group.id} className="space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <h2 className="text-sm font-bold text-slate-900">{group.label}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-slate-500">
                  {group.articles.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {group.articles.map((article) => (
                  <GuideArticle key={article.id} article={article} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <CircleHelp size={21} />
            </div>
            <h3 className="mt-4 text-sm font-bold text-slate-900">No guides match that search</h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-500">
              Try a different word or clear the topic filter to see all TaskFlow guides.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Clear search and filters
            </button>
          </div>
        )}
      </section>

      {/* PERMISSION REMINDER */}
      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <ShieldCheck size={17} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Not seeing an action?</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Some actions depend on your workspace role, project role and task assignment. Check the Roles & permissions guides above before assuming something is missing.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCategory("roles");
            }}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Read role guides <ArrowRight size={12} />
          </button>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-[11px] text-slate-400">
        <span>TaskFlow · Help & guidance</span>
        <Link href="/dashboard" className="font-semibold text-slate-500 transition hover:text-blue-600">
          Back to TaskFlow
        </Link>
      </footer>
    </div>
  );
}
