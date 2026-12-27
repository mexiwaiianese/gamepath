import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { RotationSideOutChart, VolleyballCourtDiagram } from "@/components/visuals";
import { buildPageMetadata } from "@/lib/site-config";
import { SYNTHETIC_BOX_SCORE, SYNTHETIC_LINEUPS } from "@/lib/synthetic-data";

export const metadata = buildPageMetadata({
  title: "Volleyball Showcase",
  description:
    "Visual volleyball breakdown pairing box-score totals with rotation side-out rates, serve-receive seams, and lineup combinations.",
  path: "/sports/volleyball",
});

export default function VolleyballPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Bright Photo Banner with Light Bottom-Only Scrim */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 shadow-xl">
        <img
          src="/images/court-serve-receive.jpg"
          alt="Collegiate volleyball team set in serve-receive formation on a bright hardwood court"
          className="h-72 w-full object-cover object-center sm:h-96"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-950/80 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-sky-300 backdrop-blur">
              Initial Sport — Volleyball
            </span>
            <StatusBadge status="Available" />
            <StatusBadge status="Planned" />
          </div>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white drop-shadow sm:text-5xl">
            Rotations, serve-receive, and personnel — at a glance.
          </h1>
        </div>
      </div>

      {/* Quick Synthetic Stat Strip */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/25 bg-sky-950/25 px-4 py-3 text-xs text-sky-100">
        <span>
          <strong>Fictional Match:</strong> {SYNTHETIC_BOX_SCORE.team} vs.{" "}
          {SYNTHETIC_BOX_SCORE.opponent} ({SYNTHETIC_BOX_SCORE.setsScore})
        </span>
        <span className="font-mono text-sky-300">
          Box Score: {SYNTHETIC_BOX_SCORE.hittingPct} Hit% • {SYNTHETIC_BOX_SCORE.kills} K •{" "}
          {SYNTHETIC_BOX_SCORE.attackErrors} E • {SYNTHETIC_BOX_SCORE.digs} Digs
        </span>
      </div>

      {/* Court + Side-Out Visuals */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <VolleyballCourtDiagram />
        <RotationSideOutChart />
      </div>

      {/* Compact 2-Card Lineup Comparison */}
      <section className="mt-8 grid gap-6 md:grid-cols-2">
        {SYNTHETIC_LINEUPS.map((lineup) => (
          <div
            key={lineup.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <StatusBadge status="Planned" />
              <span
                className={`font-mono text-lg font-bold ${
                  lineup.pointDiff >= 0 ? "text-emerald-300" : "text-amber-300"
                }`}
              >
                {lineup.pointDiff >= 0 ? `+${lineup.pointDiff}` : lineup.pointDiff} pts
              </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-slate-100">{lineup.label}</h2>
            <p className="mt-1 text-xs text-slate-400">{lineup.players}</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 font-mono text-xs text-slate-300">
              <span>Side-out: {lineup.sideOutPct}%</span>
              <span className="text-slate-400">{lineup.sampleNote}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/request-demo"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Request Volleyball Demo
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/for-coaches"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
        >
          Coach Workflows
        </Link>
      </div>
    </div>
  );
}
