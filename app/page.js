"use client";
import MarketingBackground from "./component/MarketingBackground";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Circle,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Navbar from "./component/Navbar";

const ease = [0.22, 1, 0.36, 1];

const sampleTasks = [
  {
    title: "Review homepage structure",
    assignee: "Riya",
    initials: "R",
    tone: "violet",
    priority: "High",
    status: "In progress",
  },
  {
    title: "Check tablet breakpoints",
    assignee: "You",
    initials: "Y",
    tone: "blue",
    priority: "Medium",
    status: "To do",
  },
  {
    title: "Review invitation flow",
    assignee: "Alex",
    initials: "A",
    tone: "amber",
    priority: "Low",
    status: "Completed",
  },
  {
    title: "Confirm project permissions",
    assignee: "You",
    initials: "Y",
    tone: "blue",
    priority: "Medium",
    status: "To do",
  },
];

const capabilityItems = [
  {
    icon: LayoutDashboard,
    title: "Workspaces",
    description: "Keep each team's work in its own shared space.",
  },
  {
    icon: FolderKanban,
    title: "Projects",
    description: "Group related work and keep the bigger picture clear.",
  },
  {
    icon: ListTodo,
    title: "Tasks",
    description: "Give work an owner, a priority and a clear status.",
  },
  {
    icon: Users,
    title: "Team roles",
    description: "Bring people in with workspace roles and invitations.",
  },
];

function Reveal({ children, className = "", delay = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        delay: reduceMotion ? 0 : delay,
        ease,
      }}
    >
      {children}
    </motion.div>
  );
}

function Avatar({ initials, tone = "blue", size = "sm" }) {
  const tones = {
    blue: "bg-blue-100 text-blue-700",
    violet: "bg-violet-100 text-violet-700",
    amber: "bg-amber-100 text-amber-700",
    green: "bg-emerald-100 text-emerald-700",
  };

  const sizes = {
    sm: "h-7 w-7 text-[10px]",
    md: "h-8 w-8 text-[11px]",
  };

  return (
    <span
      role="img"
      aria-label={`Sample teammate ${initials}`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-white ${tones[tone]} ${sizes[size]}`}
    >
      {initials}
    </span>
  );
}

function StatusPill({ status }) {
  const styles = {
    "In progress": "border-blue-100 bg-blue-50 text-blue-700",
    "To do": "border-slate-200 bg-slate-50 text-slate-600",
    Completed: "border-emerald-100 bg-emerald-50 text-emerald-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function TaskRow({ task }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-slate-100 px-3 py-3.5 sm:px-4 sm:py-4">
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border ${
              task.status === "Completed"
                ? "border-emerald-500 bg-emerald-500 text-white"
                : "border-slate-300 bg-white text-transparent"
            }`}
          >
            {task.status === "Completed" ? (
              <Check size={10} strokeWidth={3} />
            ) : null}
          </span>

          <span
            className={`truncate text-[11px] font-semibold sm:text-xs ${
              task.status === "Completed"
                ? "text-slate-400 line-through"
                : "text-slate-800"
            }`}
          >
            {task.title}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 pl-[27px] text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Avatar initials={task.initials} tone={task.tone} />
            {task.assignee}
          </span>

          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                task.priority === "High"
                  ? "bg-rose-500"
                  : task.priority === "Medium"
                    ? "bg-amber-400"
                    : "bg-slate-300"
              }`}
            />
            {task.priority} priority
          </span>
        </div>
      </div>

      <StatusPill status={task.status} />
    </div>
  );
}


function ProductPreview({ reduceMotion }) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: reduceMotion ? 0 : 0.9,
        delay: reduceMotion ? 0 : 0.18,
        ease,
      }}
      className="relative mx-auto w-full max-w-[1200px]"
    >
      {/* Soft background glow */}
      <div className="absolute -inset-x-6 -bottom-7 -top-5 -z-10 rounded-[30px] bg-blue-100/50 blur-2xl" />

      {/* Responsive TaskFlow preview */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_30px_90px_-42px_rgba(15,35,75,0.35)] sm:rounded-[26px]">
        <picture>
          {/* Mobile preview */}
          <source
            media="(max-width: 639px)"
            srcSet="/taskflow-dashboard-mobile.png"
          />

          {/* Desktop preview */}
          <Image
            src="/taskflow-dashboard.png"
            alt="TaskFlow dashboard showing workspace overview, projects, team members and tasks"
            width={1800}
            height={900}
            priority
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="block h-auto w-full"
          />
        </picture>
      </div>
    </motion.div>
  );
}

function CapabilityItem({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
        <Icon size={18} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 max-w-[240px] text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}


function PlanCard({
  name,
  description,
  price,
  billing,
  points,
  featured = false,
}) {
  return (
    <article
      className={`rounded-2xl border p-5 sm:p-6 ${
        featured
          ? "border-blue-200 bg-blue-50/60"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold tracking-tight text-slate-900">
          {name}
        </h3>

        {featured && (
          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-blue-700">
            Best value
          </span>
        )}
      </div>

      <p className="mt-2 text-xs leading-5 text-slate-500">
        {description}
      </p>

      <div className="mt-5">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-slate-950">
            {price}
          </span>
          <span className="text-xs text-slate-500">{billing}</span>
        </div>
      </div>

      <ul className="mt-6 space-y-3">
        {points.map((point) => (
          <li
            key={point}
            className="flex items-start gap-2.5 text-xs leading-5 text-slate-700"
          >
            <Check
              size={14}
              className="mt-0.5 shrink-0 text-blue-600"
              aria-hidden="true"
            />
            {point}
          </li>
        ))}
      </ul>
    </article>
  );
}


export default function Home() {
  const reduceMotion = useReducedMotion();

  return (
    <main className="min-h-screen overflow-hidden text-slate-900 selection:bg-blue-100 selection:text-blue-950">
  
      <div className="relative z-50">
        <Navbar />
      </div>

      {/* HERO */}
      <section className="relative px-4 pb-16 pt-[122px] sm:px-6 sm:pb-20 sm:pt-[140px] lg:pt-[150px]">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-4xl text-center">
          

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.7,
                delay: reduceMotion ? 0 : 0.04,
                ease,
              }}
              className="mx-auto max-w-[900px] text-[clamp(2.85rem,6.6vw,5.7rem)] font-semibold leading-[0.98] tracking-[-0.075em] text-slate-950"
            >
              All tasks and projects,
              <span className="block text-blue-600">
                in one place.
              </span>
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.65,
                delay: reduceMotion ? 0 : 0.14,
                ease,
              }}
              className="mx-auto mt-5 max-w-[610px] text-sm leading-6 text-slate-600 sm:mt-6 sm:text-base sm:leading-7"
            >
              Bring your workspaces, projects and tasks together. Know what's
              moving, who's on it, and what needs attention next.
            </motion.p>

            {/* HERO ACTIONS */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.6,
                delay: reduceMotion ? 0 : 0.23,
                ease,
              }}
              className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row"
            >
              <Link
                href="/dashboard"
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-13px_rgba(37,99,235,0.75)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-[0_14px_30px_-13px_rgba(37,99,235,0.7)] active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none sm:w-auto"
              >
                Get started for free
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>

              <Link
                href="#features"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition duration-200 hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700 motion-reduce:transition-none sm:w-auto"
              >
                Explore TaskFlow
                <ArrowUpRight size={15} className="text-slate-400" />
              </Link>
            </motion.div>

            {/* PRODUCT KEYWORDS */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: reduceMotion ? 0 : 0.55,
                delay: 0.34,
              }}
              className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-medium text-slate-400 sm:text-[11px]"
            >
              <span>Workspaces</span>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-slate-300"
              />
              <span>Projects</span>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-slate-300"
              />
              <span>Tasks</span>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-slate-300"
              />
              <span>Team roles</span>
            </motion.div>
          </div>

          {/* PRODUCT PREVIEW */}
          <div className="mt-10 sm:mt-12 lg:mt-14">
            <ProductPreview reduceMotion={reduceMotion} />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="scroll-mt-28 border-t border-slate-200/80 bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
      >
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-9 max-w-2xl sm:mb-11">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
              The pieces, connected
            </p>

            <h2
              id="features-heading"
              className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.055em] text-slate-950 sm:text-4xl"
            >
              Everything has a place.
            </h2>
          </Reveal>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {capabilityItems.map((item) => (
              <CapabilityItem key={item.title} {...item} />
            ))}
          </div>
        </div>
      </section>

   
{/* PRICING */}
<section
  id="pricing"
  aria-labelledby="pricing-heading"
  className="scroll-mt-28 border-t border-slate-200/80 bg-[#f7f9fc] px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
>
  <div className="mx-auto grid max-w-6xl gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
    <Reveal>
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
        Plans that leave room to grow
      </p>

      <h2
        id="pricing-heading"
        className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-[-0.055em] text-slate-950 sm:text-4xl"
      >
        Start with what you need.
      </h2>

      <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">
        Start free and upgrade when your team needs more room to grow.
      </p>
    </Reveal>

    <div className="grid gap-3 sm:grid-cols-2">
      <Reveal delay={0.04}>
        <PlanCard
          name="Free"
          description="Everything you need to get started."
          price="₹0"
          billing="/ forever"
          points={[
            "Up to 4 owned workspaces",
            "Up to 4 members per workspace",
            "Core task management features",
          ]}
        />
      </Reveal>

      <Reveal delay={0.1}>
        <PlanCard
          name="Pro"
          description="More room for growing teams."
          price="₹149"
          billing="/ month"
          points={[
            "Unlimited owned workspaces",
            "Unlimited workspace members",
            "All core task management features",
            "More room to grow your team",
          ]}
          featured
        />
      </Reveal>
    </div>

    <p className="text-[11px] leading-5 text-slate-500 lg:col-start-2">
      Annual Pro subscription: ₹1,499 per year.Save ₹289 annually
    </p>
  </div>
</section>


      {/* FINAL CTA */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="scroll-mt-28 bg-white px-5 py-14 sm:px-8 sm:py-16 lg:px-12"
      >
        <Reveal>
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[22px] border border-slate-200 bg-[#fbfcfe] px-6 py-8 sm:flex-row sm:items-center sm:px-9 sm:py-9">
            <div className="max-w-xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
                Ready when you are
              </p>

              <h2
                id="contact-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-slate-950 sm:text-3xl"
              >
                Bring your work into focus.
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Start with a workspace and give your next task a clear place
                to go.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-blue-700 motion-reduce:transition-none"
            >
              Open TaskFlow
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 bg-white px-5 py-6 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
    <Link
  href="/"
  className="inline-flex items-center gap-2.5"
  aria-label="TaskFlow home"
>
  <Image
    src="/icon.png"
    alt="TaskFlow logo"
    width={44}
    height={44}
    className="h-9 w-9 object-contain"
  />

  <span className="text-xl font-extrabold tracking-tight text-slate-900">
    Task<span className="text-blue-600">Flow</span>
  </span>
</Link>

          <p className="text-[11px] text-slate-400">
            A clearer place to keep work moving.
          </p>

          <p className="text-[11px] text-slate-400">
            © {new Date().getFullYear()} TaskFlow
          </p>
        </div>
      </footer>
    </main>
  );
}
