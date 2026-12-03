/* Hallmark. Shape: long document with one working demo. Theme: TaskFlow's own light blue/cyan identity.
   Signature: the project role switcher. Material: facts from the TaskFlow project reference only. */
"use client";

import { useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Code,
  FolderKanban,
  Globe,
  Layers,
  Minus,
  SquareCheck,
} from "lucide-react";

const tokens = `
:root {
  --tf-paper: #f8fafc;
  --tf-surface: #ffffff;
  --tf-ink: #0f172a;
  --tf-muted: #475569;
  --tf-line: #e2e8f0;
  --tf-blue: #1d4ed8;
  --tf-blue-deep: #1e40af;
  --tf-cyan: #0891b2;
  --tf-tint: #ecfeff;
}
html, body { overflow-x: clip; }
`;

const levels = [
  {
    icon: Layers,
    name: "Workspace",
    text: "A shared home for a group of people and their projects.",
    indent: "",
  },
  {
    icon: FolderKanban,
    name: "Project",
    text: "A work area with its own members, owner, settings and tasks.",
    indent: "sm:ml-10",
  },
  {
    icon: SquareCheck,
    name: "Task",
    text: "One piece of work, either personal or part of a project.",
    indent: "sm:ml-20",
  },
];

const actions = [
  { label: "Edit the project", roles: ["Owner", "Admin"] },
  { label: "Delete the project", roles: ["Owner"] },
  { label: "Create and delete project tasks", roles: ["Owner", "Admin"] },
  { label: "Reassign project tasks", roles: ["Owner", "Admin"] },
  { label: "Update the status of your own task", roles: ["Owner", "Admin", "Member"] },
];

const roles = ["Owner", "Admin", "Member"];

const details = [
  {
    title: "Personal and team work",
    text: "Personal tasks stay assigned to you. Project owners and admins can assign project tasks to people on the project.",
  },
  {
    title: "Clear status",
    text: "Tasks are To do, In progress or Completed. Unfinished tasks past their due date show as overdue.",
  },
  {
    title: "Invitations",
    text: "Invite existing TaskFlow users to a workspace by username. Invitations expire after 7 days.",
  },
];

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tf-blue)";

const primaryButton = `inline-flex min-h-12 items-center gap-2 rounded-full bg-(--tf-blue) px-6 font-semibold text-(--tf-surface) transition-colors hover:bg-(--tf-blue-deep) active:translate-y-px ${focus}`;

const textLink = `inline-flex min-h-11 items-center gap-2 rounded-md font-medium text-(--tf-ink) underline-offset-4 hover:text-(--tf-blue) hover:underline ${focus}`;

// Only position is animated, so the content stays visible without JavaScript.
const rise = {
  initial: { y: 24 },
  whileInView: { y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
};

function RoleDemo() {
  const [role, setRole] = useState("Owner");

  return (
    <div className="rounded-3xl border border-(--tf-line) bg-(--tf-surface) p-5 sm:p-8">
      <div role="group" aria-label="Choose a project role" className="flex flex-wrap gap-2">
        {roles.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={role === item}
            onClick={() => setRole(item)}
            className={`min-h-11 rounded-full border px-5 font-medium transition-colors active:translate-y-px ${focus} ${
              role === item
                ? "border-(--tf-ink) bg-(--tf-ink) text-(--tf-surface)"
                : "border-(--tf-line) text-(--tf-muted) hover:border-(--tf-cyan) hover:text-(--tf-ink)"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <ul className="mt-6 divide-y divide-(--tf-line)" aria-live="polite">
        {actions.map((action) => {
          const allowed = action.roles.includes(role);
          const Icon = allowed ? Check : Minus;

          return (
            <li key={action.label} className="flex items-center gap-4 py-4">
              <motion.span
                key={`${role}-${allowed}`}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className={`grid size-8 shrink-0 place-items-center rounded-full ${
                  allowed
                    ? "bg-(--tf-tint) text-(--tf-cyan)"
                    : "bg-(--tf-paper) text-(--tf-muted)"
                }`}
              >
                <Icon aria-hidden="true" className="size-4" />
              </motion.span>
              <span className={allowed ? "text-(--tf-ink)" : "text-(--tf-muted)"}>
                {action.label}
                <span className="sr-only">{allowed ? ": allowed" : ": not allowed"}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function AboutPage() {
  return (
    <MotionConfig reducedMotion="user">
      <style>{tokens}</style>

      <div className="min-h-screen overflow-x-clip bg-(--tf-paper) text-(--tf-ink) antialiased">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
          <Link href="/" className={`flex min-h-11 items-center gap-2 rounded-md text-xl font-bold ${focus}`}>
            <SquareCheck aria-hidden="true" className="size-6 text-(--tf-blue)" />
            TaskFlow
          </Link>
          <Link href="/dashboard" className={textLink}>
            Dashboard
          </Link>
        </header>

        <main>
          <section className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-8 sm:pb-28 sm:pt-20">
            <motion.div initial={{ y: 28 }} animate={{ y: 0 }} transition={rise.transition}>
              <h1 className="max-w-4xl break-words text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">
                Your tasks and your team&apos;s
              </h1>
              <p className="mt-6 max-w-xl text-lg text-(--tf-muted) sm:text-xl">
                TaskFlow is a task manager for personal to-dos and shared projects.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/dashboard" className={primaryButton}>
                  Open dashboard
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link href="/help" className={textLink}>
                  Visit the Help Center
                </Link>
              </div>
            </motion.div>
          </section>

          <section className="border-y border-(--tf-line) bg-(--tf-surface)">
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-28">
              <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
                How work is organized
              </h2>
              <ol className="mt-12 space-y-4">
                {levels.map(({ icon: Icon, name, text, indent }) => (
                  <motion.li
                    key={name}
                    {...rise}
                    className={`flex items-start gap-5 rounded-2xl border border-(--tf-line) bg-(--tf-paper) p-6 sm:p-8 ${indent}`}
                  >
                    <Icon aria-hidden="true" className="mt-1 size-7 shrink-0 text-(--tf-cyan)" />
                    <div className="min-w-0">
                      <h3 className="text-2xl font-semibold">{name}</h3>
                      <p className="mt-1 text-(--tf-muted)">{text}</p>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>
          </section>

          <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
                Roles set the rules
              </h2>
              <p className="mt-5 max-w-md text-lg text-(--tf-muted)">
                Each project has an owner, admins and members. Pick a role to see what it can do.
              </p>
            </div>
            <RoleDemo />
          </section>

          <section className="border-t border-(--tf-line) bg-(--tf-surface)">
            <dl className="mx-auto max-w-6xl divide-y divide-(--tf-line) px-4 py-12 sm:px-8 sm:py-16">
              {details.map((item) => (
                <div key={item.title} className="grid gap-2 py-8 md:grid-cols-2 md:gap-10">
                  <dt className="text-2xl font-semibold">{item.title}</dt>
                  <dd className="max-w-lg text-lg text-(--tf-muted)">{item.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>

        <footer className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
          <p className="text-4xl font-bold tracking-tight sm:text-6xl">TaskFlow</p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
            <a href="https://daman45.com" target="_blank" rel="noopener noreferrer" className={textLink}>
              <Globe aria-hidden="true" className="size-5" />
              Portfolio
            </a>
            <a href="https://github.com/DXMAN-45/TaskFlow" target="_blank" rel="noopener noreferrer" className={textLink}>
              <Code aria-hidden="true" className="size-5" />
              GitHub
            </a>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
