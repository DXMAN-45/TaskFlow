"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Github,
  Instagram,
  Mail,
} from "lucide-react";
import Navbar from "../component/Navbar";

const contactLinks = [
  {
    name: "Email",
    value: "damanstudyonly@gmail.com",
    description: "For questions, feedback, or anything you'd like to discuss.",
    href: "mailto:damanstudyonly@gmail.com",
    icon: Mail,
    action: "Send an email",
    external: false,
  },
  {
    name: "Instagram",
    value: "@dxman_45",
    description: "Connect and say hello on Instagram.",
    href: "https://www.instagram.com/dxman_45/",
    icon: Instagram,
    action: "Open Instagram",
    external: true,
  },
  {
    name: "GitHub",
    value: "dxman-45",
    description: "Explore the code and follow the work on GitHub.",
    href: "https://github.com/dxman-45",
    icon: Github,
    action: "View GitHub",
    external: true,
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
          {/* Soft blue and cyan background light */}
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
                <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-white/75 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-800 shadow-sm shadow-cyan-900/5 backdrop-blur-sm">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-cyan-600"
                  />
                  Contact
                </p>

                <h1 className="text-5xl font-bold leading-[1.05] tracking-[-0.055em] text-slate-950 sm:text-7xl lg:text-8xl">
                  Let&apos;s get in touch.
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                  Have a question, an idea, or feedback about TaskFlow? Choose
                  whichever way works best for you. I&apos;d be glad to hear from
                  you.
                </p>

                <a
                  href="mailto:damanstudyonly@gmail.com"
                  className={`mt-8 inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-13px_rgba(37,99,235,0.75)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-[0_14px_30px_-13px_rgba(37,99,235,0.7)] active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none ${focusStyle}`}
                >
                  <Mail size={17} aria-hidden="true" />
                  Send me an email
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </motion.div>
            </section>

            {/* Contact methods */}
            <section
              aria-label="Contact options"
              className="mx-auto max-w-6xl px-4 pb-24 sm:px-8 sm:pb-32"
            >
              <div className="grid gap-4 md:grid-cols-3">
                {contactLinks.map((item, index) => {
                  const Icon = item.icon;

                  return (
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
                      <div className="flex items-start justify-between gap-4">
                        <span className="flex size-12 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-700 transition-colors group-hover:border-cyan-100 group-hover:bg-cyan-50 group-hover:text-cyan-700">
                          <Icon size={21} aria-hidden="true" />
                        </span>

                        <ArrowUpRight
                          size={19}
                          aria-hidden="true"
                          className="text-slate-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600"
                        />
                      </div>

                      <div className="mt-8">
                        <p className="text-sm font-semibold text-slate-500">
                          {item.name}
                        </p>

                        <h2 className="mt-2 break-words text-xl font-bold tracking-tight text-slate-950 sm:text-[22px]">
                          {item.value}
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-slate-500">
                          {item.description}
                        </p>
                      </div>

                      <span className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-semibold text-blue-700">
                        {item.action}
                        <ArrowRight
                          size={15}
                          aria-hidden="true"
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </span>
                    </motion.a>
                  );
                })}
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
