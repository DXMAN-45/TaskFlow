
import FloatingBackground from "../component/FloatingBackground";

export default function FloatingTestPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#fbfcfe] text-slate-900">

      {/* Floating cube background */}
      <FloatingBackground />

      {/* Test page content */}
      <div className="relative z-10">

        <header className="border-b border-slate-200/70 bg-white/70 px-6 py-5 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <h1 className="text-xl font-extrabold tracking-tight">
              Task<span className="text-blue-600">Flow</span>
            </h1>

            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              Animation test
            </span>
          </div>
        </header>

        <section className="mx-auto flex min-h-[75vh] max-w-5xl flex-col items-center justify-center px-5 py-20 text-center">

          <span className="rounded-full border border-blue-100 bg-blue-50/80 px-4 py-2 text-xs font-semibold text-blue-700">
            Floating Background Preview
          </span>

          <h2 className="mt-7 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Give your workspace
            <span className="block text-blue-600">
              a little more life.
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            This page tests TaskFlow's floating cube animation.
            Watch the background as the cubes gently move and rotate.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <div className="rounded-xl border border-slate-200 bg-white/90 px-5 py-3 text-sm font-medium shadow-sm">
              Slow movement
            </div>

            <div className="rounded-xl border border-slate-200 bg-white/90 px-5 py-3 text-sm font-medium shadow-sm">
              Gentle rotation
            </div>

            <div className="rounded-xl border border-slate-200 bg-white/90 px-5 py-3 text-sm font-medium shadow-sm">
              Responsive design
            </div>
          </div>

          <p className="mt-12 text-xs font-medium text-slate-400">
            Scroll down to test the fixed background.
          </p>

          <div className="mt-3 animate-bounce text-blue-500">
            ↓
          </div>
        </section>

        <section className="border-t border-slate-200/70 bg-white/65 px-5 py-24 text-center backdrop-blur-[2px]">
          <h3 className="text-2xl font-bold tracking-tight">
            Still floating?
          </h3>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
            The cubes should remain visible in the background while you
            scroll this page.
          </p>
        </section>

        <footer className="border-t border-slate-200/70 px-5 py-6 text-center text-xs text-slate-400">
          TaskFlow · Floating animation test
        </footer>

      </div>
    </main>
  );
}
