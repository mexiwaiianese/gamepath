import Link from "next/link";
import { ArrowRight, ClipboardCheck, Repeat, Target } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { SyntheticNotice } from "@/components/synthetic-notice";
import { buildPageMetadata } from "@/lib/site-config";
import { SYNTHETIC_INTERPRETATION_STEPS } from "@/lib/synthetic-data";

export const metadata = buildPageMetadata({
  title: "For Coaches",
  description:
    "In-match and post-match volleyball workflows that turn rally logs into evidence-backed rotation, lineup, and serve-receive adjustments.",
  path: "/for-coaches",
});

export default function ForCoachesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
          For Coaches
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          Spend less time hunting through spreadsheets and more time coaching the next rotation.
        </h1>
        <p className="text-lg leading-relaxed text-slate-300">
          Between sets, you don&apos;t need 40 unsorted columns. You need to see which rotation
          stalled, which lineup stabilized serve-receive, and the exact rallies behind the numbers.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Repeat,
            status: "Available" as const,
            title: "Reliable Court-Side Capture",
            body: "Keep official scoring on one machine while an assistant tracks a secondary stat book on LAN — without risking overwritten scores.",
          },
          {
            icon: Target,
            status: "Planned" as const,
            title: "Rotation & Lineup Diagnostics",
            body: "Compare side-out efficiency across R1–R6 and personnel combinations with explicit denominators and low-sample warnings.",
          },
          {
            icon: ClipboardCheck,
            status: "Planned" as const,
            title: "Practice Plans Backed by Evidence",
            body: "Jump from a post-match takeaway straight to the cited rally IDs so players see why a seam adjustment or shot-selection drill matters.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <Icon className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <StatusBadge status={card.status} />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-100">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{card.body}</p>
            </div>
          );
        })}
      </div>

      <section className="mt-12 space-y-5">
        <SyntheticNotice />
        <div className="grid gap-5 md:grid-cols-3">
          {SYNTHETIC_INTERPRETATION_STEPS.map((step) => (
            <div
              key={step.stage}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
                {step.stage}
              </p>
              <h3 className="mt-2 text-base font-semibold text-slate-100">{step.headline}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.evidence}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/request-demo"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Schedule a Coach Demo
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/sports/volleyball"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
        >
          View Full Volleyball Example
        </Link>
      </div>
    </div>
  );
}
