import Link from "next/link";
import { ArrowRight, Globe, HardDrive, Layers } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";
import { FEATURE_MATURITY_MATRIX } from "@/lib/synthetic-data";

export const metadata = buildPageMetadata({
  title: "Product Overview",
  description:
    "How GamePath pairs a local-first live court engine with an opt-in hosted sports intelligence portal, starting with volleyball and built to extend to additional sports.",
  path: "/product",
});

export default function ProductPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
          Product Architecture
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          Two cleanly separated layers: an authoritative local engine and an opt-in hosted portal.
        </h1>
        <p className="text-lg leading-relaxed text-slate-300">
          GamePath is not a cloud-only stat sheet or a Hudl clone. Live capture remains fast,
          offline-capable, and private on your local computer, while the hosted portal adds
          authorized remote observation, coaching intelligence, and controlled video annotation.
        </p>
      </div>

      {/* Local vs Hosted comparison */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-emerald-300">
              <HardDrive className="h-5 w-5" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                Layer 1 — Local-First Engine
              </span>
            </div>
            <StatusBadge status="Available" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-50">
            Authoritative Live Capture on Your Machine
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Designed for gym realities: unreliable Wi-Fi, fast rallies, substitutions, libero
            swaps, and referee challenges. Everything commits locally first.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
            <li>• Master scorer owns the official scoreboard; secondary stat books reconcile locally.</li>
            <li>• Clockwise side-out rotation tracking regardless of court orientation.</li>
            <li>• Deterministic replay for undo, post-rally corrections, and challenge reversals.</li>
            <li>• Zero internet dependency — a disconnected installation stays 100% functional.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-sky-500/30 bg-slate-900/70 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sky-300">
              <Globe className="h-5 w-5" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                Layer 2 — Opt-In Hosted Portal
              </span>
            </div>
            <StatusBadge status="Pilot" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-50">
            Authorized External Access &amp; Intelligence
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            When an organization explicitly enables outbound HTTPS publication, selected match
            data syncs to an isolated hosted portal with server-side role enforcement.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
            <li>• Publication defaults to OFF with per-organization, team, and match controls.</li>
            <li>• Modes: OFF, Scoreboard-Only, Approved Aggregate, or Approved Identified Stats.</li>
            <li>• Pre-publish preview shows exactly what will leave the local machine.</li>
            <li>• Separate private workspace for explicitly authorized remote video annotation.</li>
          </ul>
        </div>
      </div>

      {/* Sport-extensible note */}
      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/80 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-100">
              Sport-Extensible Architecture (Volleyball First)
            </h2>
          </div>
          <StatusBadge status="Planned" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          Volleyball is the initial sport because its rotation, serve-receive, and personnel
          interactions directly reward contextual analysis. Core identity, consent, publication
          outbox, and analytics primitives are structured so additional sports can be added without
          rewriting the privacy or governance model.
        </p>
      </div>

      {/* Transparent Feature Maturity Matrix */}
      <section className="mt-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
              Transparent Roadmap
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-50 sm:text-3xl">
              Feature Maturity Matrix
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            We clearly distinguish what is available today from pilot and planned capabilities.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3.5 font-semibold">Capability</th>
                <th className="px-5 py-3.5 font-semibold">Area</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {FEATURE_MATURITY_MATRIX.map((row) => (
                <tr key={row.capability} className="align-top hover:bg-slate-900/80">
                  <td className="px-5 py-4 font-medium text-slate-100">{row.capability}</td>
                  <td className="px-5 py-4 font-mono text-xs text-slate-400">{row.area}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={row.maturity} />
                  </td>
                  <td className="px-5 py-4 text-slate-300">{row.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          href="/sports/volleyball"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          See Volleyball Showcase
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/how-it-works"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
        >
          How Local-to-Hosted Works
        </Link>
      </div>
    </div>
  );
}
