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
      {/* Bright 2-Column Split Hero */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900/60 via-slate-950 to-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-200">
                <span>Volleyball First</span>
                <span aria-hidden="true" className="text-slate-500">•</span>
                <span>Local-First Engine</span>
                <span aria-hidden="true" className="text-slate-500">•</span>
                <span>Sharing OFF by Default</span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
                See what <span className="text-sky-400">turned the set</span>.
              </h1>

              <p className="text-lg leading-relaxed text-slate-300">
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
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-400/60"
                >
                  Explore Volleyball
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 shadow-2xl shadow-sky-950/40">
                <img
                  src="/images/hero-volleyball-action.jpg?v=20261228"
                  alt="Two collegiate volleyball players jumping together at the net to block a volleyball"
                  className="h-auto w-full object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-xs backdrop-blur">
                  <span className="font-mono font-semibold text-sky-300">
                    R3 Side-Out: 41% (9/22)
                  </span>
                  <span className="text-slate-300">
                    Seam 5–6 Alert • Synthetic Match
                  </span>
                </div>
              </div>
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

      {/* 2-Up Real App UI Showcase */}
      <section className="border-y border-slate-800/80 bg-slate-900/35">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
                Real Local Application
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-50">
                Fast court-side scoring &amp; instant match stats.
              </h2>
            </div>
            <Link
              href="/product"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200"
            >
              Full product roadmap
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <figure className="space-y-2.5">
              <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 shadow-xl">
                <img
                  src="/images/ui-local-scorer.png"
                  alt="GamePath local court scorer interface showing live synthetic match court zones and rally buttons"
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="flex items-center justify-between text-xs text-slate-400">
                <span>Live Court Scorer (offline-capable, synthetic roster)</span>
                <StatusBadge status="Available" />
              </figcaption>
            </figure>

            <figure className="space-y-2.5">
              <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 shadow-xl">
                <img
                  src="/images/ui-stats-view.png"
                  alt="GamePath live match stats drawer displaying player kills, hitting percentage, assists, and digs"
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="flex items-center justify-between text-xs text-slate-400">
                <span>Sortable Live Match Stats &amp; Multi-Keeper Confidence</span>
                <StatusBadge status="Available" />
              </figcaption>
            </figure>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {[
              { status: "Available" as const, text: "Offline court scoring, rotations, libero & LAN views" },
              { status: "Pilot" as const, text: "Opt-in HTTPS live portal & authorized clip tagging" },
              { status: "Planned" as const, text: "Rotation/lineup intelligence & multi-sport expansion" },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3 text-xs text-slate-200"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                  <span>{item.text}</span>
                </span>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built for the Sideline + Team Huddle CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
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

            <Link
              href="/privacy-security"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200"
            >
              Privacy &amp; security boundary
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-slate-700/80 shadow-xl">
              <img
                src="/images/coach-sideline.jpg?v=20261228"
                alt="Volleyball coach with a tablet watching a men's team prepare a forearm pass to receive a serve"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Visual CTA Card with Bright Team Huddle */}
        <div className="mt-14 grid items-center overflow-hidden rounded-2xl border border-sky-500/30 bg-slate-900/85 md:grid-cols-12">
          <div className="md:col-span-5">
            <img
              src="/images/volleyball-team-huddle.jpg?v=20261228"
              alt="Five smiling collegiate men's volleyball players posing together in front of the net after a match"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between gap-4 p-6 sm:p-8 md:col-span-7 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-50 sm:text-2xl">
                Evaluate GamePath with synthetic demo data.
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Pricing is request-demo only during controlled school pilots.
              </p>
            </div>
            <Link
              href="/request-demo"
              className="shrink-0 rounded-lg bg-sky-500 px-5 py-3 text-center text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              Request Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
