"use client";

import { useRef } from "react";
import Link from "next/link";
import Navbar from "./component/Navbar";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDashed,
  Command,
  Layers3,
  LayoutDashboard,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 34 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.12 } },
};

function Reveal({ children, className = "", delay = 0 }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children }) {
  return (
    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-white/75 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-700 shadow-sm shadow-blue-950/[0.03] backdrop-blur">
      <span className="h-1.5 w-1.5 rounded-full bg-blue-600 shadow-[0_0_0_4px_rgba(37,99,235,0.10)]" />
      {children}
    </div>
  );
}

function Avatar({ initials, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-100 text-blue-700",
    violet: "bg-violet-100 text-violet-700",
    amber: "bg-amber-100 text-amber-700",
    emerald: "bg-emerald-100 text-emerald-700",
  };
  return (
    <div className={`flex h-7 w-7 items-center justify-center rounded-full ring-2 ring-white text-[9px] font-bold ${tones[tone]}`}>
      {initials}
    </div>
  );
}

function Progress({ value, color = "bg-blue-600" }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
      <motion.div
        className={`h-full rounded-full ${color}`}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.25, ease }}
      />
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[760px] [perspective:1400px]">
      <motion.div
        initial={{ opacity: 0, y: 55, rotateX: 9, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 1.15, delay: 0.35, ease }}
        className="relative rounded-[22px] border border-white/80 bg-white/90 p-2 shadow-[0_35px_100px_-35px_rgba(30,64,175,0.32)] ring-1 ring-slate-900/[0.05] backdrop-blur-xl sm:rounded-[28px] sm:p-3"
      >
        <div className="overflow-hidden rounded-[15px] border border-slate-200/80 bg-[#f8faff] sm:rounded-[20px]">
          <div className="flex h-11 items-center justify-between border-b border-slate-200/80 bg-white px-3 sm:h-14 sm:px-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-600/20"><Layers3 size={14} /></div>
              <span className="text-xs font-bold tracking-tight text-slate-800 sm:text-sm">taskflow</span>
              <span className="hidden h-4 w-px bg-slate-200 sm:block" />
              <span className="hidden text-[11px] text-slate-400 sm:block">Workspace / Product launch</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden h-7 w-32 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[9px] text-slate-400 sm:flex"><Search size={11} /> Search anything...</div>
              <div className="flex -space-x-2"><Avatar initials="AM" /><Avatar initials="JD" tone="violet" /><Avatar initials="SK" tone="amber" /></div>
              <div className="h-7 w-7 rounded-full bg-slate-200" />
            </div>
          </div>

          <div className="grid min-h-[330px] grid-cols-[104px_1fr] sm:min-h-[390px] sm:grid-cols-[165px_1fr]">
            <aside className="border-r border-slate-200/80 bg-white p-2.5 sm:p-4">
              <div className="mb-5 px-1 text-[8px] font-bold uppercase tracking-[0.16em] text-slate-400 sm:text-[9px]">Workspace</div>
              <div className="mb-1 flex items-center gap-2 rounded-lg bg-blue-50 px-2 py-2 text-[9px] font-semibold text-blue-700 sm:text-[11px]"><LayoutDashboard size={13} /> Overview</div>
              <div className="mb-1 flex items-center gap-2 rounded-lg px-2 py-2 text-[9px] text-slate-500 sm:text-[11px]"><Layers3 size={13} /> Projects</div>
              <div className="mb-1 flex items-center gap-2 rounded-lg px-2 py-2 text-[9px] text-slate-500 sm:text-[11px]"><CheckCircle2 size={13} /> My tasks</div>
              <div className="mb-5 flex items-center gap-2 rounded-lg px-2 py-2 text-[9px] text-slate-500 sm:text-[11px]"><Users size={13} /> Members</div>
              <div className="mb-2 px-1 text-[8px] font-bold uppercase tracking-[0.16em] text-slate-400 sm:text-[9px]">Your projects</div>
              {["Website redesign", "Mobile app", "Marketing"].map((name, i) => <div key={name} className="flex items-center gap-2 px-1 py-2 text-[8px] text-slate-500 sm:text-[10px]"><span className={`h-1.5 w-1.5 rounded-sm ${["bg-blue-500", "bg-violet-500", "bg-amber-500"][i]}`} /> <span className="truncate">{name}</span></div>)}
              <div className="mt-4 hidden items-center gap-2 border-t border-slate-100 pt-4 text-[10px] text-slate-400 sm:flex"><Plus size={12} /> New project</div>
            </aside>

            <div className="p-3 sm:p-6">
              <div className="mb-4 flex items-start justify-between sm:mb-6">
                <div><div className="text-[8px] font-medium text-slate-400 sm:text-[10px]">MONDAY, NOVEMBER 30</div><div className="mt-1 text-sm font-bold tracking-tight text-slate-900 sm:text-xl">Good morning, Alex <span className="inline-block origin-bottom animate-[tf-wave_2s_ease-in-out_infinite]">✦</span></div><div className="mt-1 text-[9px] text-slate-500 sm:text-xs">Here's what's happening with your team.</div></div>
                <div className="flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-2 text-[8px] font-semibold text-white shadow-lg shadow-blue-600/20 sm:px-3 sm:text-[10px]"><Plus size={11} /> New task</div>
              </div>

              <div className="mb-4 grid grid-cols-3 gap-2 sm:mb-5 sm:gap-3">
                {[{ label: "Total tasks", value: "48", note: "+12% this week", color: "text-blue-600" }, { label: "In progress", value: "16", note: "Across 4 projects", color: "text-violet-600" }, { label: "Completed", value: "32", note: "Great momentum", color: "text-emerald-600" }].map((item) => <div key={item.label} className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:p-3.5"><div className="text-[8px] text-slate-400 sm:text-[10px]">{item.label}</div><div className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-2xl">{item.value}</div><div className={`mt-1 hidden text-[8px] font-medium sm:block ${item.color}`}>{item.note}</div></div>)}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.25fr_0.75fr]">
                <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
                  <div className="mb-3 flex items-center justify-between"><div><div className="text-[10px] font-bold text-slate-800 sm:text-xs">Project progress</div><div className="mt-0.5 text-[8px] text-slate-400 sm:text-[9px]">Keep your work moving forward</div></div><MoreHorizontal size={15} className="text-slate-400" /></div>
                  {[{ name: "Website redesign", value: 82, color: "bg-blue-600", due: "Dec 04" }, { name: "Mobile application", value: 64, color: "bg-violet-500", due: "Dec 12" }, { name: "Marketing launch", value: 38, color: "bg-amber-500", due: "Dec 18" }].map((p) => <div key={p.name} className="mb-3 last:mb-0"><div className="mb-1.5 flex justify-between text-[8px] sm:text-[9px]"><span className="font-semibold text-slate-700">{p.name}</span><span className="text-slate-400">{p.value}%</span></div><Progress value={p.value} color={p.color} /></div>)}
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
                  <div className="mb-3 flex items-center justify-between"><div className="text-[10px] font-bold text-slate-800 sm:text-xs">What's next</div><span className="rounded-full bg-blue-50 px-2 py-0.5 text-[8px] font-semibold text-blue-600">Today</span></div>
                  {[{ title: "Review homepage", tag: "Design", color: "bg-violet-100 text-violet-700" }, { title: "Fix login flow", tag: "Development", color: "bg-blue-100 text-blue-700" }, { title: "Team stand-up", tag: "Meeting", color: "bg-amber-100 text-amber-700" }].map((t, i) => <div key={t.title} className="mb-2.5 flex items-start gap-2 last:mb-0"><div className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${i === 0 ? "border-blue-500 bg-blue-500 text-white" : "border-slate-300"}`}>{i === 0 && <Check size={9} />}</div><div className="min-w-0"><div className="truncate text-[8px] font-semibold text-slate-700 sm:text-[9px]">{t.title}</div><span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[7px] font-semibold ${t.color}`}>{t.tag}</span></div></div>)}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2.5"><div className="flex items-center gap-2"><div className="flex h-6 w-6 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm"><Zap size={12} /></div><div><div className="text-[8px] font-bold text-slate-800 sm:text-[9px]">Your team is in flow</div><div className="text-[7px] text-slate-500 sm:text-[8px]">Everything is moving in the right direction.</div></div></div><div className="hidden -space-x-2 sm:flex"><Avatar initials="AM" /><Avatar initials="JD" tone="violet" /><Avatar initials="SK" tone="amber" /><Avatar initials="+2" tone="emerald" /></div></div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 35, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, delay: 1.05, ease }}
        className="absolute -right-2 top-[17%] hidden rounded-2xl border border-white/80 bg-white/95 p-3 shadow-[0_20px_50px_-20px_rgba(30,64,175,0.35)] backdrop-blur-xl sm:block lg:-right-12"
      >
        <div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={16} /></div><div><div className="text-[10px] font-bold text-slate-800">Task completed</div><div className="text-[9px] text-slate-400">Homepage review · just now</div></div></div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -30, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.9, delay: 1.2, ease }}
        className="absolute -bottom-7 -left-4 hidden rounded-2xl border border-white/80 bg-white/95 p-3 shadow-[0_20px_50px_-20px_rgba(30,64,175,0.3)] backdrop-blur-xl sm:block lg:-left-12"
      >
        <div className="flex items-center gap-3"><div className="flex -space-x-2"><Avatar initials="JD" tone="violet" /><Avatar initials="SK" tone="amber" /><Avatar initials="AM" /></div><div><div className="text-[10px] font-bold text-slate-800">Your team, in sync</div><div className="text-[9px] text-slate-400">Collaborating in one place</div></div><div className="ml-1 h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" /></div>
      </motion.div>
    </div>
  );
}

const featureCards = [
  { number: "01", icon: Layers3, title: "Every project, in focus.", text: "Bring projects, priorities and progress into one clear workspace. Know what matters and what needs attention.", tone: "blue", detail: "Projects that stay connected" },
  { number: "02", icon: CheckCircle2, title: "Tasks that move work forward.", text: "Create, assign and prioritize work. Give every task an owner, a status and a clear next step.", tone: "violet", detail: "From to-do to done" },
  { number: "03", icon: Users, title: "Your team, moving together.", text: "Keep the right people involved with shared workspaces, team roles and a single source of truth.", tone: "cyan", detail: "Collaboration without the chaos" },
];

export default function Home() {
  const pageRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: pageRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 0.35], [0, 115]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.32], [1, 0.25]);
  const reduceMotion = useReducedMotion();

  return (
    <main ref={pageRef} className="relative min-h-screen overflow-hidden bg-[#fbfcff] text-slate-900 selection:bg-blue-200 selection:text-blue-950">
      <style jsx global>{`
        @keyframes tf-grid-drift { from { transform: translateY(0); } to { transform: translateY(48px); } }
        @keyframes tf-orbit { from { transform: rotate(0deg) translateX(10px) rotate(0deg); } to { transform: rotate(360deg) translateX(10px) rotate(-360deg); } }
        @keyframes tf-pulse { 0%,100% { opacity:.45; transform:scale(.96); } 50% { opacity:.85; transform:scale(1.04); } }
        @keyframes tf-wave { 0%,100% { transform:rotate(0deg); } 25% { transform:rotate(18deg); } 55% { transform:rotate(-8deg); } }
        .tf-grid { background-image: linear-gradient(rgba(37,99,235,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,.045) 1px, transparent 1px); background-size: 58px 58px; mask-image: linear-gradient(to bottom, black, transparent 88%); }
        .tf-noise { background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.14'/%3E%3C/svg%3E"); }
        @media (prefers-reduced-motion: reduce) { *,*::before,*::after { scroll-behavior:auto !important; animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; } }
      `}</style>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1000px] overflow-hidden">
        <div className="tf-grid absolute inset-0 opacity-80" />
        <div className="absolute -left-[22rem] -top-48 h-[650px] w-[650px] rounded-full bg-blue-300/20 blur-[120px]" style={{ animation: reduceMotion ? "none" : "tf-pulse 9s ease-in-out infinite" }} />
        <div className="absolute -right-[18rem] top-24 h-[650px] w-[650px] rounded-full bg-cyan-200/30 blur-[130px]" style={{ animation: reduceMotion ? "none" : "tf-pulse 11s ease-in-out infinite reverse" }} />
        <div className="tf-noise absolute inset-0 opacity-[0.12]" />
      </div>

      <div className="relative z-30"><Navbar /></div>

      {/* HERO */}
      <section className="relative z-10 mx-auto flex min-h-[850px] max-w-[1440px] flex-col items-center px-5 pb-28 pt-32 text-center sm:px-8 sm:pt-36 lg:min-h-[960px] lg:px-12 lg:pt-40">
        <motion.div style={reduceMotion ? {} : { y: heroY, opacity: heroOpacity }} className="relative z-10 flex w-full flex-col items-center">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <Eyebrow><Sparkles size={12} /> A clearer way to work together</Eyebrow>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 38, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, delay: 0.12, ease }}
            className="max-w-5xl text-[clamp(3.25rem,8.2vw,7.7rem)] font-semibold leading-[0.94] tracking-[-0.075em] text-slate-950"
          >
            Make space for
            <span className="relative mt-1 block bg-gradient-to-r from-blue-700 via-blue-500 to-cyan-500 bg-clip-text pb-3 text-transparent">
              work that flows.
              <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: 0.85, ease }} className="absolute -bottom-1 left-[12%] h-[3px] w-[76%] origin-left rounded-full bg-gradient-to-r from-blue-500/0 via-blue-500/50 to-cyan-400/0" />
            </span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.38, ease }} className="mt-7 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            Projects, tasks and people — finally working in sync. TaskFlow gives your team the clarity to focus, the structure to move forward, and the space to do its best work.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.52, ease }} className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Link href="/dashboard" className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-blue-600 px-7 py-4 text-sm font-semibold text-white shadow-[0_12px_35px_-12px_rgba(37,99,235,.7)] transition duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-[0_18px_45px_-12px_rgba(37,99,235,.65)] active:scale-[.98] sm:w-auto">
              Get started for free <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <a href="#product" className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/70 px-7 py-4 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:bg-white sm:w-auto">
              Explore the platform <ArrowUpRight size={15} className="text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85, duration: 0.8 }} className="mt-5 flex items-center gap-2 text-[11px] font-medium text-slate-400">
            <div className="flex -space-x-2"><Avatar initials="AM" /><Avatar initials="JD" tone="violet" /><Avatar initials="SK" tone="amber" /><Avatar initials="RK" tone="emerald" /></div>
            <span>Built for teams that make things happen</span>
          </motion.div>
        </motion.div>

        <div className="relative z-10 mt-16 w-full px-0 sm:mt-20 sm:px-8 lg:mt-24 lg:px-16">
          <div className="absolute left-1/2 top-1/2 h-[380px] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/15 blur-[100px]" />
          <DashboardPreview />
        </div>
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-32 w-[85%] -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent to-white/90 blur-2xl" />
      </section>

      {/* TRUST / POSITIONING STRIP */}
      <section className="relative z-10 border-y border-slate-200/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-7 sm:px-8 md:flex-row lg:px-12">
          <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 md:text-left">One connected space for your team's work</p>
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-semibold text-slate-500 sm:gap-x-10"><span className="flex items-center gap-2"><Layers3 size={14} className="text-blue-500" /> Projects</span><span className="flex items-center gap-2"><CheckCircle2 size={14} className="text-blue-500" /> Tasks</span><span className="flex items-center gap-2"><Users size={14} className="text-blue-500" /> Workspaces</span><span className="flex items-center gap-2"><MessageCircle size={14} className="text-blue-500" /> Collaboration</span></div>
        </div>
      </section>

      {/* PRODUCT STORY */}
      <section id="product" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:px-12">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.7fr]">
          <Reveal><Eyebrow>Less scattered. More momentum.</Eyebrow><h2 className="max-w-3xl text-4xl font-semibold leading-[1.04] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-6xl">Your team's work deserves <span className="text-blue-600">one clear direction.</span></h2></Reveal>
          <Reveal delay={0.12}><p className="max-w-lg pb-1 text-base leading-7 text-slate-500">Stop jumping between disconnected tools and scattered updates. Bring the moving parts of your work into a shared space that makes progress easier to see.</p></Reveal>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {featureCards.map((feature, index) => {
            const Icon = feature.icon;
            return <Reveal key={feature.number} delay={index * 0.1}>
              <motion.article whileHover={{ y: -8 }} transition={{ duration: 0.3, ease }} className="group relative h-full overflow-hidden rounded-[26px] border border-slate-200/80 bg-white p-7 shadow-[0_10px_40px_-30px_rgba(15,23,42,.18)] transition-shadow duration-500 hover:shadow-[0_25px_65px_-35px_rgba(37,99,235,.25)] sm:p-8">
                <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-blue-50 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 transition duration-500 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white"><Icon size={21} /></div>
                <div className="relative mt-12 text-[10px] font-bold tracking-[0.2em] text-blue-500">{feature.number} / {feature.detail}</div>
                <h3 className="relative mt-3 text-2xl font-semibold tracking-[-0.04em] text-slate-900">{feature.title}</h3>
                <p className="relative mt-3 text-sm leading-7 text-slate-500">{feature.text}</p>
                <div className="relative mt-8 flex items-center justify-between border-t border-slate-100 pt-5"><span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Built into TaskFlow</span><ArrowUpRight size={16} className="text-slate-300 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-600" /></div>
              </motion.article>
            </Reveal>;
          })}
        </div>
      </section>

      {/* WORKSPACE SHOWCASE */}
      <section className="relative overflow-hidden bg-[#0b1530] py-28 text-white sm:py-36">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_25%,rgba(37,99,235,.28),transparent_38%),radial-gradient(ellipse_at_15%_85%,rgba(8,145,178,.16),transparent_35%)]" />
        <div className="tf-grid absolute inset-0 opacity-[0.18]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-12">
          <Reveal><div><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200"><Command size={12} /> A workspace that works</div><h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-5xl lg:text-6xl">Big picture clarity. <span className="text-blue-300">Day-to-day control.</span></h2><p className="mt-6 max-w-lg text-base leading-8 text-blue-100/65">Give every team a shared home for its projects and tasks. Keep ownership clear, organize the details and make it easier for everyone to see what comes next.</p>
            <div className="mt-9 space-y-4">{["Keep projects organized by workspace", "Give every task a clear owner and status", "Bring teammates into the work that matters"].map((line) => <div key={line} className="flex items-center gap-3 text-sm text-blue-50/90"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-400/15 text-blue-300"><Check size={12} /></span>{line}</div>)}</div>
            <Link href="/dashboard" className="group mt-10 inline-flex items-center gap-3 text-sm font-semibold text-white">Bring your work together <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link>
          </div></Reveal>

          <Reveal delay={0.15}>
            <div className="relative">
              <div className="absolute -inset-8 rounded-[40px] bg-blue-500/15 blur-[70px]" />
              <div className="relative rounded-[25px] border border-white/10 bg-white/[0.07] p-3 shadow-[0_30px_100px_-30px_rgba(0,0,0,.65)] backdrop-blur-xl sm:p-5">
                <div className="rounded-[17px] border border-white/10 bg-[#111f3d] p-4 sm:p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4"><div><div className="text-[10px] font-medium text-blue-200/50">YOUR WORKSPACE</div><div className="mt-1 text-base font-semibold">Studio North</div></div><div className="flex -space-x-2"><Avatar initials="AM" /><Avatar initials="JD" tone="violet" /><Avatar initials="SK" tone="amber" /><Avatar initials="+3" tone="emerald" /></div></div>
                  <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl border border-white/10 bg-white/[0.04] p-4"><div className="text-[10px] text-blue-100/50">Active projects</div><div className="mt-2 text-3xl font-semibold">08</div><div className="mt-1 text-[9px] text-emerald-300">Across your workspace</div></div><div className="rounded-xl border border-white/10 bg-white/[0.04] p-4"><div className="text-[10px] text-blue-100/50">Team members</div><div className="mt-2 text-3xl font-semibold">12</div><div className="mt-1 text-[9px] text-blue-200/60">Working together</div></div></div>
                  <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4"><div className="mb-4 flex items-center justify-between"><span className="text-xs font-semibold">Project activity</span><span className="text-[9px] text-blue-100/45">This week</span></div>{[{ name: "Website experience", percent: 86, color: "bg-blue-400" }, { name: "Mobile product", percent: 62, color: "bg-cyan-300" }, { name: "Launch campaign", percent: 44, color: "bg-violet-400" }].map((item) => <div key={item.name} className="mb-4 last:mb-0"><div className="mb-2 flex justify-between text-[10px]"><span className="text-blue-50/80">{item.name}</span><span className="text-blue-100/50">{item.percent}%</span></div><div className="h-1.5 rounded-full bg-white/10"><motion.div initial={{ width: 0 }} whileInView={{ width: `${item.percent}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease }} className={`h-full rounded-full ${item.color}`} /></div></div>)}</div>
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-blue-300/15 bg-blue-400/10 p-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-300/15 text-blue-200"><Sparkles size={15} /></div><div><div className="text-[10px] font-semibold">A little more clarity, every day.</div><div className="mt-0.5 text-[9px] text-blue-100/50">Your projects and people, connected.</div></div></div>
                </div>
              </div>
              <motion.div animate={reduceMotion ? {} : { y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute -right-4 top-12 hidden rounded-xl border border-white/10 bg-[#17294d] p-3 shadow-xl sm:block"><div className="flex items-center gap-2"><div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300"><CheckCircle2 size={14} /></div><div><div className="text-[9px] font-semibold">Project updated</div><div className="text-[8px] text-blue-100/45">A moment ago</div></div></div></motion.div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FLOW / BENEFIT SECTION */}
      <section className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:px-12">
        <div className="mx-auto max-w-3xl text-center"><Reveal><Eyebrow>From busy to in flow</Eyebrow><h2 className="text-4xl font-semibold leading-[1.06] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-6xl">Less time managing work. <span className="text-blue-600">More time doing it.</span></h2><p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-500">A simple rhythm for the way teams actually work: get organized, move with purpose, and see progress take shape.</p></Reveal></div>
        <div className="relative mt-16 grid gap-8 md:grid-cols-3 md:gap-5">
          <div className="absolute left-[16%] right-[16%] top-8 hidden border-t border-dashed border-blue-200 md:block" />
          {[{ n: "01", title: "Bring it together", text: "Create a workspace for your team and bring the right people into one shared place.", icon: Layers3 }, { n: "02", title: "Make progress visible", text: "Turn projects into clear tasks, assign ownership and keep priorities in view.", icon: CircleDashed }, { n: "03", title: "Keep the momentum", text: "Track what is moving, what is finished and what deserves attention next.", icon: Zap }].map((step, i) => { const Icon = step.icon; return <Reveal key={step.n} delay={i * 0.12}><div className="relative text-center"><div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-100 bg-white text-blue-600 shadow-[0_8px_30px_-15px_rgba(37,99,235,.35)]"><Icon size={23} /></div><div className="mt-6 text-[10px] font-bold tracking-[0.22em] text-blue-500">STEP {step.n}</div><h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{step.title}</h3><p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-slate-500">{step.text}</p></div></Reveal>; })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative px-5 pb-20 sm:px-8 sm:pb-28 lg:px-12">
        <Reveal><div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#0b1530] px-6 py-16 text-center shadow-[0_30px_90px_-40px_rgba(30,64,175,.45)] sm:rounded-[38px] sm:px-12 sm:py-24">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(34,120,255,.48),transparent_55%),radial-gradient(ellipse_at_0%_0%,rgba(8,145,178,.18),transparent_40%)]" /><div className="tf-grid absolute inset-0 opacity-20" />
          <div className="relative mx-auto max-w-3xl"><div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-blue-200"><Sparkles size={21} /></div><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-200/70">Your next chapter starts here</p><h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.055em] text-white sm:text-6xl">Make room for your best work.</h2><p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-blue-100/65 sm:text-base">Bring your projects, tasks and team into one connected workspace. Find your flow with TaskFlow.</p><Link href="/dashboard" className="group mt-9 inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-bold text-blue-700 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-blue-50">Get started with TaskFlow <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link></div>
        </div></Reveal>
      </section>

      <footer className="border-t border-slate-200/70 bg-white/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-center sm:px-8 md:flex-row md:text-left lg:px-12"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white"><Layers3 size={15} /></div><span className="text-sm font-bold tracking-tight text-slate-800">TaskFlow</span></div><p className="text-xs text-slate-400">A clearer way to move work forward.</p><Link href="/dashboard" className="text-xs font-semibold text-blue-600 transition hover:text-blue-800">Open your workspace <ChevronRight size={13} className="ml-1 inline" /></Link></div>
      </footer>
    </main>
  );
}
