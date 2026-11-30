"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "./component/Navbar";

const features = [
  {
    image: "/card1.gif",
    alt: "Task clarity",
    title: "COMPLETE CLARITY",
    description: "Instantly visualize your task status and team progress.",
  },
  {
    image: "/card2.gif",
    alt: "Task organization",
    title: "EFFORTLESS ORGANIZATION",
    description: "Create, assign, and prioritize tasks with ease.",
  },
  {
    image: "/card3.gif",
    alt: "Team collaboration",
    title: "SEAMLESS COLLABORATION",
    description: "Real-time updates and integrated commenting.",
  },
];

/* Scroll-reveal wrapper: fades + slides content in once it enters the viewport */
function Reveal({ children, delay = 0, direction = "up", className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hidden =
    direction === "left"
      ? "-translate-x-8"
      : direction === "right"
      ? "translate-x-8"
      : "translate-y-8";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`tf-reveal transition-all duration-700 ease-out ${
        visible ? "translate-x-0 translate-y-0 opacity-100" : `${hidden} opacity-0`
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-white via-blue-50/30 to-white">
      {/* Motion styles (kept inside this file, respects reduced-motion) */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes tf-fade-up {
              from { opacity: 0; transform: translateY(24px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            @keyframes tf-float {
              0%, 100% { transform: translateY(0); }
              50%      { transform: translateY(-10px); }
            }
            @keyframes tf-shimmer {
              0%   { background-position: 0% 50%; }
              100% { background-position: 200% 50%; }
            }
            @keyframes tf-drift-a {
              0%, 100% { transform: translate(0, 0) scale(1); }
              50%      { transform: translate(-30px, 24px) scale(1.12); }
            }
            @keyframes tf-drift-b {
              0%, 100% { transform: translate(0, 0) scale(1); }
              50%      { transform: translate(34px, -20px) scale(1.1); }
            }
            @keyframes tf-pulse-ring {
              0%   { box-shadow: 0 0 0 0 rgba(59,130,246,0.45); }
              70%  { box-shadow: 0 0 0 14px rgba(59,130,246,0); }
              100% { box-shadow: 0 0 0 0 rgba(59,130,246,0); }
            }
            @keyframes tf-bg-orb {
              0%, 100% { transform: translate(0,0); opacity: .55; }
              50%      { transform: translate(20px,-30px); opacity: .85; }
            }

            .tf-fade-up { opacity: 0; animation: tf-fade-up .8s cubic-bezier(.22,1,.36,1) forwards; }
            .tf-float   { animation: tf-float 6s ease-in-out infinite; }
            .tf-shimmer {
              background-size: 200% auto;
              animation: tf-shimmer 4s linear infinite;
            }
            .tf-drift-a { animation: tf-drift-a 9s ease-in-out infinite; }
            .tf-drift-b { animation: tf-drift-b 11s ease-in-out infinite; }
            .tf-pulse   { animation: tf-pulse-ring 2.4s ease-out infinite; }
            .tf-orb     { animation: tf-bg-orb 12s ease-in-out infinite; }

            @media (prefers-reduced-motion: reduce) {
              .tf-fade-up, .tf-float, .tf-shimmer, .tf-drift-a,
              .tf-drift-b, .tf-pulse, .tf-orb {
                animation: none !important;
                opacity: 1 !important;
              }
              .tf-reveal {
                transition: none !important;
                opacity: 1 !important;
                transform: none !important;
              }
            }
          `,
        }}
      />

      {/* Soft ambient background orbs */}
      <div className="pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl tf-orb" />
      <div
        className="pointer-events-none absolute -right-24 top-96 h-72 w-72 rounded-full bg-cyan-200/30 blur-3xl tf-orb"
        style={{ animationDelay: "3s" }}
      />

      <Navbar />

      {/* Hero Section */}
      <section className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-16 pt-32 sm:px-8 sm:pt-36 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-10 lg:pb-24 lg:pt-40">
        {/* Left Content */}
        <div className="flex min-w-0 flex-col gap-6">
          <div className="space-y-5">
            <h1
              className="tf-fade-up text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl xl:text-7xl"
              style={{ animationDelay: "100ms" }}
            >
              Work Smarter,
              <br />
              Not Harder.
              <br />
              <span className="tf-shimmer bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-600 bg-clip-text text-transparent">
                Achieve Flow
              </span>{" "}
              with TaskFlow.
            </h1>

            <p
              className="tf-fade-up max-w-xl text-base font-medium leading-7 text-slate-600 sm:text-lg sm:leading-8"
              style={{ animationDelay: "300ms" }}
            >
              Centralize tasks, track progress, and boost collaboration in one
              powerful, intuitive platform. Join thousands of high-performing
              teams.
            </p>
          </div>

          {/* Main CTA */}
          <div
            className="tf-fade-up flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: "500ms" }}
          >
            <Link
              href="/dashboard"
              className="tf-pulse group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-7 py-4 text-base font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/30 active:scale-95 sm:w-fit"
            >
              Start Your Free Trial
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          {/* Feature Cards */}
          <div
            id="features"
            className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3"
          >
            {features.map((feature, i) => (
              <Reveal key={feature.title} delay={i * 130}>
                <div className="group flex h-full flex-row items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg hover:shadow-blue-500/5 sm:flex-col sm:items-start sm:p-4">
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl p-2 sm:h-20 sm:w-20">
                    <Image
                      src={feature.image}
                      alt={feature.alt}
                      width={100}
                      height={100}
                      unoptimized
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <h2 className="text-sm font-extrabold tracking-wide text-slate-800">
                      {feature.title}
                    </h2>
                    <p className="text-sm leading-6 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Right Content */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Hero Image */}
          <div
            className="tf-fade-up"
            style={{ animationDelay: "350ms" }}
          >
            <div className="tf-float relative w-full overflow-hidden rounded-3xl border border-blue-100/70 bg-gradient-to-br from-blue-50 to-cyan-50 p-2 shadow-xl shadow-blue-900/5 sm:p-4">
              <Image
                src="/hero.png"
                alt="TaskFlow project and task management dashboard"
                width={1000}
                height={750}
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-auto w-full rounded-2xl object-contain"
              />
            </div>
          </div>

          {/* Sponsor Logos */}
          <Reveal delay={150} direction="right">
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                Built for modern productivity
              </p>

              <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8">
                {[
                  { src: "/sponserlogo1.jpg", alt: "Partner logo 1" },
                  { src: "/sponserlogo2.jpg", alt: "Partner logo 2" },
                  { src: "/sponserlogo34.jpg", alt: "Partner logo 3" },
                ].map((logo) => (
                  <div
                    key={logo.src}
                    className="relative h-10 w-24 transition-transform duration-300 hover:scale-110 sm:h-12 sm:w-28"
                  >
                    <Image
                      src={logo.src}
                      alt={logo.alt}
                      fill
                      sizes="112px"
                      className="object-contain"
                    />
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-center text-sm font-medium italic leading-7 text-slate-600 sm:text-base">
                  "TaskFlow transformed our product team's productivity. It's
                  clean, powerful, and essential."
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="mx-auto w-full max-w-7xl px-5 pb-12 sm:px-8 lg:px-10 lg:pb-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 px-6 py-12 shadow-xl shadow-blue-950/10 sm:px-10 sm:py-14 lg:px-16">
            {/* Decorative Background */}
            <div className="tf-drift-a pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="tf-drift-b pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />

            <div className="relative flex flex-col items-center justify-between gap-7 text-center lg:flex-row lg:text-left">
              <div className="max-w-2xl space-y-3">
                <h2 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                  Ready to unlock your team's potential?
                </h2>
                <p className="text-sm leading-6 text-blue-100/80 sm:text-base">
                  Bring your projects, tasks, and team together. Start
                  organizing your work with TaskFlow.
                </p>
              </div>

              <Link
                href="/dashboard"
                className="group flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-95 sm:w-fit sm:text-base"
              >
                Join For Free
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
