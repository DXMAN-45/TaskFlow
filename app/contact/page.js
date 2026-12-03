"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import Navbar from "../component/Navbar";

const contactLinks = [
  {
    name: "Email",
    value: "damanstudyonly@gmail.com",
    description: "For questions, feedback, or anything you'd like to discuss.",
    href: "mailto:damanstudyonly@gmail.com",
    action: "Send an email",
    external: false,
    label: "01",
  },
  {
    name: "Instagram",
    value: "@dxman_45",
    description: "Connect and say hello on Instagram.",
    href: "https://www.instagram.com/dxman_45/",
    action: "Open Instagram",
    external: true,
    label: "02",
  },
  {
    name: "GitHub",
    value: "dxman-45",
    description: "Explore the code and follow the work on GitHub.",
    href: "https://github.com/dxman-45",
    action: "View GitHub",
    external: true,
    label: "03",
  },
];

const ease = [0.22, 1, 0.36, 1];

const focusStyle =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600";

export default function ContactPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[#f7f9fc] text-slate-900 antialiased">
        <Navbar />

        <main className="relative isolate overflow-hidden">
          {/* Background glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <div className="absolute -right-40 -top-36 h-[520px] w-[520px] rounded-full bg-cyan-200/45 blur-3xl" />

            <div className="absolute -left-40 top-[480px] h-[420px] w-[420px] rounded-full bg-blue-200/35 blur-3xl" />
          </div>

          <div className="relative z-10">
            {/* Intro */}
            <section className="mx-auto max-w-6xl px-4 pb-14 pt-36 sm:px-8 sm:pb-20 sm:pt-44 lg:pt-48">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease }}
                className="max-w-3xl"
              >
                <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-white/75 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-800 shadow-sm backdrop-blur-sm">
                  Contact
                </p>

                <h1 className="text-5xl font-bold leading-[1.05] tracking-[-0.055em] text-slate-950 sm:text-7xl lg:text-8xl">
                  Let&apos;s get in touch.
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                  Have a question, an idea, or feedback about TaskFlow?
                  Choose whichever way works best for you. I&apos;d be glad
                  to hear from you.
                </p>

                <a
                  href="mailto:damanstudyonly@gmail.com"
                  className={`mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-13px_rgba(37,99,235,0.75)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0 ${focusStyle}`}
                >
                  Send me an email
                </a>
              </motion.div>
            </section>

            {/* Contact methods */}
            <section
              aria-label="Contact options"
              className="mx-auto max-w-6xl px-4 pb-24 sm:px-8 sm:pb-32"
            >
              <div className="grid gap-4 md:grid-cols-3">
                {contactLinks.map((item, index) => (
                  <motion.a
                    key={item.name}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.08,
                      ease,
                    }}
                    className={`group flex min-h-[245px] flex-col rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-[0_12px_36px_-28px_rgba(15,23,42,0.28)] backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-[0_20px_45px_-28px_rgba(37,99,235,0.3)] sm:p-7 ${focusStyle}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tracking-[0.16em] text-cyan-700">
                        {item.label}
                      </span>

                      <span className="rounded-full border border-slate-200 px-3 py-1 text-[10px] font-semibold text-slate-500 transition-colors group-hover:border-blue-200 group-hover:text-blue-700">
                        {item.name}
                      </span>
                    </div>

                    <div className="mt-10">
                      <h2 className="break-words text-xl font-bold tracking-tight text-slate-950 sm:text-[22px]">
                        {item.value}
                      </h2>

                      <p className="mt-3 text-sm leading-6 text-slate-500">
                        {item.description}
                      </p>
                    </div>

                    <span className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-semibold text-blue-700 transition-colors group-hover:text-cyan-700">
                      {item.action}
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </motion.a>
                ))}
              </div>
            </section>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200/80 bg-white/80 px-4 py-6 sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
            <Link
              href="/"
              aria-label="TaskFlow home"
              className={`inline-flex min-h-11 items-center gap-2.5 rounded-md ${focusStyle}`}
            >
              <Image
                src="/icon.png"
                alt=""
                width={36}
                height={36}
                className="size-9 object-contain"
              />

              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Task<span className="text-blue-600">Flow</span>
              </span>
            </Link>

            <p className="text-center text-xs text-slate-400">
              A clearer place to keep work moving.
            </p>

            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} TaskFlow
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
