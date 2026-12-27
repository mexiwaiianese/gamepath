import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Lock, WifiOff } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { RotationSideOutChart, VolleyballCourtDiagram } from "@/components/visuals";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Local-First Volleyball & Sports Intelligence",
  description:
    "See what turned the set. Evidence-backed rotation, lineup, and side-out interpretation built on an offline-capable local court engine.",
  path: "/",
});

export default function HomePage() {
  return (
    <div>
      {/* Hero with action photo */}
      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div className="absolute inset-0">
          <img
            src="/images/hero-volleyball-action.jpg"
            alt="Collegiate volleyball attacker rising above the net to strike"
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/35" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sky-400/35 bg-slate-950/75 px-3.5 py-1.5 text-xs font-medium text-sky-200 backdrop-blur">
              <span>Volleyball First</span>
              <span aria-hidden="true" className="text-slate-500">•</span>
              <span>Local-First Engine</span>
              <span aria-hidden="true" className="text-slate-500">•</span>
              <span>Sharing OFF by Default</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              See what <span className="text-sky-400">turned the set</span>.
            </h1>

            <p className="text-lg leading-relaxed text-slate-200">
              Understand what happened, why it matters, and what to consider next — backed by
              rotations, lineups, and rally evidence rather than box-score totals alone.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/request-demo"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                Request Demo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sports/volleyball"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-950/70 px-5 py-3 text-sm font-semibold text-slate-100 backdrop-blur transition hover:border-sky-400/60"
              >
                Explore Volleyball
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Showcase Split: Court Diagram + Side-Out Chart */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
              Beyond Box Scores
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Box scores say .240 hitting. Context pinpoints Rotation 3.
            </h2>
          </div>
          <span className="rounded-full border border-sky-500/30 bg-sky-950/40 px-3 py-1 font-mono text-xs text-sky-200">
            Fictional / Synthetic Match Data
          </span>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <VolleyballCourtDiagram />
          <RotationSideOutChart />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              tag: "1. What Happened",
              line: "R3 side-out fell to 41% (9/22) vs. 62% across all other rotations.",
            },
            {
              tag: "2. Why It Matters",
              line: "7 of 14 team attack errors followed out-of-system passes in Seam 5–6.",
            },
            {
              tag: "3. What to Try Next",
              line: "Shift libero #15 to cover Seam 5–6 or run a high-percentage safety shot.",
            },
          ].map((item) => (
            <div
              key={item.tag}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
                {item.tag}
              </p>
              <p className="mt-1.5 text-sm font-medium text-slate-100">{item.line}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Real App Preview Band */}
      <section className="border-y border-slate-800/80 bg-slate-900/35">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 shadow-2xl shadow-sky-950/30">
                <img
                  src="/images/ui-local-scorer.png"
                  alt="GamePath local court scorer interface showing live synthetic match court zones and rally controls"
                  className="h-auto w-full"
                />
              </div>
              <p className="mt-2.5 font-mono text-xs text-slate-400">
                Live local court scorer (synthetic demo roster — North Valley High vs. Riverton Prep)
              </p>
            </div>

            <div className="space-y-5 lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
                Built for Real Gyms
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-50">
                Fast local scoring. Transparent roadmap.
              </h2>

              <ul className="space-y-3.5 text-sm text-slate-200">
                <li className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <span className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>Offline court scoring, clockwise rotations, libero &amp; LAN views</span>
                  </span>
                  <StatusBadge status="Available" />
                </li>
                <li className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <span className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>Opt-in HTTPS live observer portal &amp; authorized clip annotation</span>
                  </span>
                  <StatusBadge status="Pilot" />
                </li>
                <li className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <span className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span>Evidence-linked rotation/lineup intelligence &amp; multi-sport</span>
                  </span>
                  <StatusBadge status="Planned" />
                </li>
              </ul>

              <Link
                href="/product"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200"
              >
                See full product roadmap
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Built for the Sideline + Privacy Pills */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Local-First Privacy
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-50">
              Your gym stays authoritative.
            </h2>

            <div className="flex flex-wrap gap-2.5">
              {[
                { icon: WifiOff, text: "Offline court engine" },
                { icon: Lock, text: "External sharing OFF by default" },
                { icon: Cpu, text: "No hosted AI on athlete data" },
              ].map((pill) => {
                const Icon = pill.icon;
                return (
                  <span
                    key={pill.text}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-100"
                  >
                    <Icon className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    {pill.text}
                  </span>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/privacy-security"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200"
              >
                Privacy &amp; security boundary
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-800">
              <img
                src="/images/coach-sideline.jpg"
                alt="Volleyball coach watching live rally from the sideline with a tablet"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Compact CTA */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl border border-sky-500/30 bg-slate-900/80 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-slate-50 sm:text-2xl">
              Evaluate GamePath with synthetic demo data.
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Pricing is request-demo only during controlled school pilots.
            </p>
          </div>
          <Link
            href="/request-demo"
            className="shrink-0 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            Request Demo
          </Link>
        </div>
      </section>
    </div>
  );
}
