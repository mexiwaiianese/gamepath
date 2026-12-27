import Link from "next/link";
import { ArrowRight, Compass, Users } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { SyntheticNotice } from "@/components/synthetic-notice";
import { buildPageMetadata } from "@/lib/site-config";
import {
  SYNTHETIC_BOX_SCORE,
  SYNTHETIC_LINEUPS,
  SYNTHETIC_MATCH_LABEL,
  SYNTHETIC_ROTATIONS,
} from "@/lib/synthetic-data";

export const metadata = buildPageMetadata({
  title: "Volleyball Showcase",
  description:
    "Explore how GamePath pairs familiar volleyball box scores with rotation-level side-out rates, serve-receive context, and lineup combination evidence.",
  path: "/sports/volleyball",
});

export default function VolleyballPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            Initial Sport — Volleyball
          </span>
          <StatusBadge status="Available" />
          <StatusBadge status="Planned" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          Volleyball intelligence built around rotations, serve-receive, and personnel.
        </h1>
        <p className="text-lg leading-relaxed text-slate-300">
          Volleyball matches rarely hinge on season-long averages alone. A single stuck rotation or
          serve-receive seam can swing a set in four rallies. GamePath keeps traditional player and
          team stats at hand while organizing rally evidence by rotation and lineup.
        </p>
      </div>

      <div className="mt-8">
        <SyntheticNotice label={SYNTHETIC_MATCH_LABEL} />
      </div>

      {/* Rotation breakdown table */}
      <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-50">
              Rotation-by-Rotation Side-Out &amp; Serve-Receive Breakdown
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {SYNTHETIC_BOX_SCORE.team} vs. {SYNTHETIC_BOX_SCORE.opponent} • Final:{" "}
              {SYNTHETIC_BOX_SCORE.setsScore}
            </p>
          </div>
          <StatusBadge status="Planned" />
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4 font-semibold">Rotation</th>
                <th className="px-4 py-3 font-semibold">Setter Position</th>
                <th className="px-4 py-3 font-semibold">Side-Out %</th>
                <th className="px-4 py-3 font-semibold">Serve-Receive</th>
                <th className="px-4 py-3 font-semibold">Contextual Note</th>
                <th className="py-3 pl-4 font-semibold">Rally Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {SYNTHETIC_ROTATIONS.map((rot) => (
                <tr
                  key={rot.rotation}
                  className={rot.sideOutPct < 50 ? "bg-amber-950/20" : undefined}
                >
                  <td className="py-3.5 pr-4 font-mono font-bold text-sky-300">{rot.rotation}</td>
                  <td className="px-4 py-3.5 text-slate-200">{rot.setterPos}</td>
                  <td className="px-4 py-3.5 font-mono">
                    <span
                      className={
                        rot.sideOutPct < 50
                          ? "font-bold text-amber-300"
                          : "font-semibold text-emerald-300"
                      }
                    >
                      {rot.sideOutPct}%
                    </span>{" "}
                    <span className="text-xs text-slate-400">
                      ({rot.sideOutWon}/{rot.sideOutAttempts})
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-200">{rot.serveReceiveAvg}</td>
                  <td className="px-4 py-3.5 text-slate-300">{rot.note}</td>
                  <td className="py-3.5 pl-4 font-mono text-xs text-sky-300">
                    {rot.rallyRefs.join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lineup & Transition cards */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sky-300">
              <Users className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-100">Lineup Combination Evidence</h2>
            </div>
            <StatusBadge status="Planned" />
          </div>
          <p className="mt-2 text-sm text-slate-300">
            Every lineup comparison reports the exact rally count and flags low-sample stretches so
            coaches never mistake a 10-rally variance for a proven trend.
          </p>
          <div className="mt-5 space-y-3">
            {SYNTHETIC_LINEUPS.map((lineup) => (
              <div
                key={lineup.id}
                className="rounded-xl border border-slate-800 bg-slate-950/75 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-100">{lineup.label}</h3>
                  <span
                    className={`font-mono text-sm font-bold ${
                      lineup.pointDiff >= 0 ? "text-emerald-300" : "text-amber-300"
                    }`}
                  >
                    {lineup.pointDiff >= 0 ? `+${lineup.pointDiff}` : lineup.pointDiff} pts
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">{lineup.players}</p>
                <p className="mt-2 font-mono text-xs text-slate-400">
                  Side-out: {lineup.sideOutPct}% • {lineup.sampleNote}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-emerald-300">
              <Compass className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-100">
                Volleyball Rules Modeled Locally Today
              </h2>
            </div>
            <StatusBadge status="Available" />
          </div>
          <p className="mt-2 text-sm text-slate-300">
            Contextual analytics are only trustworthy when the underlying rally log respects real
            volleyball rules. The local engine already enforces:
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
            <li>• Clockwise side-out rotations regardless of court/net orientation setting.</li>
            <li>• Blocked attacks that stay in play without fabricating phantom digs.</li>
            <li>• Libero replacements and substitutions tracked cleanly across sets.</li>
            <li>• Post-rally corrections and referee challenge reversals via deterministic replay.</li>
            <li>• Derived assists and traditional player/team box scores as supporting evidence.</li>
          </ul>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/request-demo"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Request a Volleyball Demo
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/for-coaches"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
        >
          Explore Coach Workflows
        </Link>
      </div>
    </div>
  );
}
