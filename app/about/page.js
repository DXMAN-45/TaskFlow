"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  FolderKanban,
  Github,
  Layers,
  Minus,
  SquareCheck,
} from "lucide-react";
import Navbar from "../component/Navbar";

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
  {
    label: "Create and delete project tasks",
    roles: ["Owner", "Admin"],
  },
  { label: "Reassign project tasks", roles: ["Owner", "Admin"] },
  { label: "Update any project task", roles: ["Owner", "Admin"] },
  {
    label: "Update a task assigned to you",
    roles: ["Owner", "Admin", "Member"],
  },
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
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

const primaryButton = `inline-flex min-h-12 items-center gap-2 rounded-full bg-blue-700 px-6 font-semibold text-white transition-colors hover:bg-blue-800 active:translate-y-px ${focus}`;

const textLink = `inline-flex min-h-11 items-center gap-2 rounded-md font-medium text-slate-800 underline-offset-4 transition-colors hover:text-blue-700 hover:underline ${focus}`;

const rise = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: {
    duration: 0.55,
    ease: [0.22, 1, 0.36, 1],
  },
};

function RoleDemo() {
  const [role, setRole] = useState("Owner");

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_55px_rgba(15,23,42,0.06)] sm:p-8">
      <div
        role="group"
        aria-label="Choose a project role"
        className="flex flex-wrap gap-2"
      >
        {roles.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={role === item}
            onClick={() => setRole(item)}
            className={`min-h-11 rounded-full border px-5 font-medium transition-colors active:translate-y-px ${focus} ${
              role === item
                ? "border-blue-700 bg-linear-to-r from-blue-700 to-cyan-600 text-white shadow-sm shadow-blue-600/15"
                : "border-slate-200 bg-white text-slate-600 hover:border-cyan-600 hover:text-slate-900"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm text-slate-500" aria-live="polite">
        Permissions shown for a project {role.toLowerCase()}.
      </p>

      <ul className="mt-2 divide-y divide-slate-100" aria-live="polite">
        {actions.map((action) => {
          const allowed = action.roles.includes(role);
          const Icon = allowed ? Check : Minus;

          return (
            <li
              key={action.label}
              className="flex items-center gap-4 py-4"
            >
              <motion.span
                key={`${role}-${action.label}-${allowed}`}
                initial={{ scale: 0.75 }}
                animate={{ scale: 1 }}
                className={`grid size-8 shrink-0 place-items-center rounded-full ${
                  allowed
                    ? "bg-cyan-50 text-cyan-700"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                <Icon aria-hidden="true" className="size-4" />
              </motion.span>

              <span
                className={
                  allowed ? "text-slate-900" : "text-slate-500"
                }
              >
                {action.label}
                <span className="sr-only">
                  {allowed ? ": allowed" : ": not allowed"}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      {role === "Member" && (
        <p className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-sm leading-relaxed text-blue-800">
          Members can update the status of project tasks assigned to them.
          They cannot create, delete or reassign project tasks.
        </p>
      )}

      {(role === "Owner" || role === "Admin") && (
        <p className="mt-4 rounded-xl bg-cyan-50 px-4 py-3 text-sm leading-relaxed text-cyan-900">
          Owners and admins can manage project tasks. Only the project owner
          can delete the project.
        </p>
      )}
    </div>
  );
}

export default function AboutPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900 antialiased">
        <Navbar />

        <main className="relative isolate overflow-hidden">
          {/* Soft cyan glow behind the full main content. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <div className="absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full bg-cyan-200/45 blur-3xl" />
            <div className="absolute -left-32 top-[700px] h-[400px] w-[400px] rounded-full bg-sky-200/35 blur-3xl" />
            <div className="absolute -right-20 bottom-[5%] h-[450px] w-[450px] rounded-full bg-cyan-100/55 blur-3xl" />
          </div>

          {/* Keep the page content above the background glow. */}
          <div className="relative z-10">
            {/* Hero */}
            <section className="relative mx-auto max-w-6xl px-4 pb-20 pt-36 sm:px-8 sm:pb-28 sm:pt-44 lg:pt-48">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-white/70 px-3.5 py-2 text-xs font-bold tracking-[0.14em] text-cyan-800 backdrop-blur-sm">
                  Personal tasks
                  <span aria-hidden="true">·</span>
                  Shared projects
                </p>

                <h1 className="max-w-4xl break-words text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl lg:text-8xl">
                  Your tasks and your team&apos;s work.
                </h1>

                <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
                  TaskFlow is a task manager for personal to-dos and shared
                  projects.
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

            {/* Workspace → Project → Task */}
            <section className="border-y border-slate-200/70 bg-white/45 backdrop-blur-[2px]">
              <div className="mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-28">
                <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
                  How work is organized
                </h2>

                <ol className="mt-12 space-y-4">
                  {levels.map(({ icon: Icon, name, text, indent }) => (
                    <motion.li
                      key={name}
                      {...rise}
                      className={`flex items-start gap-5 rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-sm shadow-slate-900/[0.02] transition-colors hover:border-cyan-200 sm:p-8 ${indent}`}
                    >
                      <Icon
                        aria-hidden="true"
                        className="mt-1 size-7 shrink-0 text-cyan-700"
                      />

                      <div className="min-w-0">
                        <h3 className="text-2xl font-semibold">{name}</h3>
                        <p className="mt-1 text-slate-600">{text}</p>
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Interactive role demo */}
            <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div>
                <p className="mb-3 text-xs font-bold tracking-[0.16em] text-cyan-700">
                  PROJECT PERMISSIONS
                </p>

                <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
                  Roles set the rules
                </h2>

                <p className="mt-5 max-w-md text-lg leading-relaxed text-slate-600">
                  Each project has an owner, admins and members. Pick a role
                  to see what it can do.
                </p>
              </div>

              <RoleDemo />
            </section>

            {/* Product details */}
            <section className="border-t border-slate-200/70 bg-white/45 backdrop-blur-[2px]">
              <dl className="mx-auto max-w-6xl divide-y divide-slate-200/80 px-4 py-12 sm:px-8 sm:py-16">
                {details.map((item) => (
                  <div
                    key={item.title}
                    className="grid gap-2 py-8 md:grid-cols-2 md:gap-10"
                  >
                    <dt className="text-2xl font-semibold">{item.title}</dt>
                    <dd className="max-w-lg text-lg leading-relaxed text-slate-600">
                      {item.text}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        </main>

        {/* Footer */}
        <footer className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-16">
          <Link
            href="/"
            aria-label="TaskFlow home"
            className={`inline-flex min-h-11 w-fit items-center gap-3 rounded-md ${focus}`}
          >
            <Image
              src="/icon.png"
              alt=""
              width={44}
              height={44}
              className="size-10 object-contain"
            />

            <span className="text-3xl font-extrabold tracking-tight text-slate-900">
              Task<span className="text-blue-600">Flow</span>
            </span>
          </Link>

          <a
            href="https://github.com/DXMAN-45/TaskFlow"
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            <Github aria-hidden="true" className="size-5" />
            GitHub
          </a>
        </footer>
      </div>
    </MotionConfig>
  );
}
