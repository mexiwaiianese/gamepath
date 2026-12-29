import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";
import { FEATURE_MATURITY_MATRIX } from "@/lib/synthetic-data";

export const metadata = buildPageMetadata({
  title: "Product Overview",
  description:
    "Authoritative local court engine paired with an opt-in hosted sports intelligence portal. Volleyball first, built to extend.",
  path: "/product",
});

export default function ProductPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Bright Setter Hero Split */}
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            Product Overview
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Local court speed. Opt-in cloud intelligence.
          </h1>
          <p className="text-base text-slate-300">
            Score offline on your laptop; publish selected match views only when your school opts
            in. Built for volleyball first and structured for additional sports.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/request-demo"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
            >
              Request Demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:border-slate-500"
            >
              How It Works
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-700/80 shadow-2xl">
            <img
              src="/images/volleyball-setter-action.jpg"
              alt="Collegiate volleyball setter jumping to deliver a clean overhead set in a bright gymnasium"
              className="aspect-video h-auto w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Multi-Screen Real UI Gallery */}
      <section className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-slate-50">Live App Screenshots (Synthetic)</h2>
          <StatusBadge status="Available" />
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <figure className="space-y-2">
            <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 shadow-xl">
              <img
                src="/images/ui-local-scorer.png"
                alt="GamePath local-first volleyball court scoring interface"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="text-xs text-slate-400">
              Court-side scorer with live rotation zones and rally controls
            </figcaption>
          </figure>
          <figure className="space-y-2">
            <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 shadow-xl">
              <img
                src="/images/ui-stats-view.png"
                alt="GamePath match stats table showing live player box scores and stat confidence"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="text-xs text-slate-400">
              Live sortable Match Stats &amp; multi-keeper confidence view
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Compact Maturity Cards */}
      <section className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-slate-50">Feature Maturity</h2>
          <div className="flex items-center gap-2">
            <StatusBadge status="Available" />
            <StatusBadge status="Pilot" />
            <StatusBadge status="Planned" />
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURE_MATURITY_MATRIX.map((row) => (
            <div
              key={row.capability}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/65 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    {row.area}
                  </span>
                  <StatusBadge status={row.maturity} />
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-100">{row.capability}</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{row.summary}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
