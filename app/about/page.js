import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FolderKanban,
  Layers3,
  ListTodo,
  Users,
} from "lucide-react";
import Navbar from "../component/Navbar";

export const metadata = {
  title: "About TaskFlow",
  description:
    "Learn about TaskFlow's approach to bringing workspaces, projects, tasks and teams together.",
};

const workflow = [
  { label: "Workspace", icon: Layers3 },
  { label: "Projects", icon: FolderKanban },
  { label: "Tasks", icon: ListTodo },
  { label: "People", icon: Users },
];

const principles = [
  { number: "01", title: "Keep work connected" },
  { number: "02", title: "Make ownership clear" },
  { number: "03", title: "Give teams room" },
];

function WorkflowCard() {
  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div className="absolute -inset-5 -z-10 rounded-[30px] bg-blue-100/60 blur-2xl" />

      <div className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_24px_70px_-42px_rgba(15,35,75,0.35)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Image
              src="/icon.png"
              alt=""
              width={30}
              height={30}
              className="h-7 w-7 object-contain"
            />
            <span className="text-sm font-bold tracking-tight text-slate-900">
              TaskFlow
            </span>
          </div>

          <span className="text-[10px] font-semibold text-slate-400">
            THE WORKFLOW
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="space-y-2.5">
            {workflow.map(({ label, icon: Icon }, index) => (
              <div key={label}>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3.5 transition-colors hover:border-blue-200 hover:bg-blue-50/30">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Icon size={17} strokeWidth={1.8} />
                  </div>

                  <span className="flex-1 text-xs font-semibold text-slate-800">
                    {label}
                  </span>

                  <span className="text-[10px] font-semibold tabular-nums text-slate-300">
                    0{index + 1}
                  </span>
                </div>

                {index < workflow.length - 1 && (
                  <div className="ml-[30px] h-2.5 border-l border-dashed border-blue-200" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfcfe] text-slate-900 selection:bg-blue-100 selection:text-blue-950">
      <Navbar />

      {/* INTRO */}
      <section className="px-5 pb-16 pt-36 sm:px-8 sm:pb-20 sm:pt-40 lg:px-12 lg:pt-44">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.19em] text-blue-600 sm:text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              About TaskFlow
            </p>

            <h1 className="mt-5 text-[clamp(2.7rem,5.4vw,4.7rem)] font-semibold leading-[1.02] tracking-[-0.065em] text-slate-950">
              Work, without the guesswork.
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              TaskFlow brings workspaces, projects, tasks and people into one
              shared place, so teams can see what&apos;s next.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-13px_rgba(37,99,235,0.75)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-[0_14px_30px_-13px_rgba(37,99,235,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                Open your workspace
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>

              <Link
                href="#our-approach"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition duration-200 hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                Our approach
                <ArrowUpRight size={15} className="text-slate-400" />
              </Link>
            </div>
          </div>

          <WorkflowCard />
        </div>
      </section>

      {/* APPROACH */}
      <section
        id="our-approach"
        className="scroll-mt-28 border-y border-slate-200/80 bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
      >
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
              Why TaskFlow
            </p>

            <h2 className="mt-3 max-w-sm text-3xl font-semibold leading-tight tracking-[-0.055em] text-slate-950 sm:text-4xl">
              Less chasing. More doing.
            </h2>
          </div>

          <div className="max-w-2xl">
            <p className="text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              Keep work connected, make ownership clear, and see what&apos;s next.
            </p>
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
              The principles
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-slate-950 sm:text-4xl">
              Simple by design.
            </h2>
          </div>

          <div className="mt-9 border-t border-slate-200">
            {principles.map((principle) => (
              <article
                key={principle.number}
                className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-3 border-b border-slate-200 py-6 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-6 sm:py-7"
              >
                <span className="text-xs font-semibold tabular-nums text-blue-600">
                  {principle.number}
                </span>

                <h3 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                  {principle.title}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-[22px] border border-slate-200 bg-white px-6 py-8 sm:flex-row sm:items-center sm:px-9 sm:py-9">
          <div className="max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
              Start here
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-slate-950 sm:text-3xl">
              Give your work a clear place.
            </h2>
          </div>

          <Link
            href="/dashboard"
            className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 motion-reduce:transition-none"
          >
            Open your workspace
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 bg-white px-5 py-6 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <Link
            href="/dashboard"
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
            © {new Date().getFullYear()} TaskFlow
          </p>
        </div>
      </footer>
    </main>
  );
}