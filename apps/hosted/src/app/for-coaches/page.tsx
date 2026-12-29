import Link from "next/link";
import { ArrowRight, ClipboardCheck, Repeat, Target } from "lucide-react";
import { RotationSideOutChart } from "@/components/visuals";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "For Coaches",
  description:
    "In-match and post-match volleyball workflows turning rally logs into clear rotation and lineup adjustments.",
  path: "/for-coaches",
});

export default function ForCoachesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            For Coaches
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Coach the next rotation, not a spreadsheet.
          </h1>
          <p className="text-base text-slate-300">
            Spot stalled rotations, compare lineups with clear sample sizes, and jump straight to
            the rallies that mattered.
          </p>
          <Link
            href="/request-demo"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            Schedule Coach Demo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-800">
            <img
              src="/images/hero-volleyball-action.jpg?v=20261228"
              alt="Two collegiate volleyball players, #4 and #11, jumping together at the net to block a volleyball"
              className="aspect-video h-auto w-full object-cover"
            />
          </div>
        </div>
      </div>

      <section className="mt-10 grid items-center gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            Rotation Diagnostics
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-50">
            Find the rotation that needs attention.
          </h2>
          <p className="text-base text-slate-300">
            In this synthetic match, Rotation 3 side-outs on 41% of rallies (9/22), compared with
            55% to 68% in the other rotations.
          </p>
        </div>
        <RotationSideOutChart />
      </section>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Repeat,
            status: "Available" as const,
            title: "Court-Side Reliability",
            body: "Offline master scoring with separate LAN secondary stat books that never overwrite official scores.",
          },
          {
            icon: Target,
            status: "Planned" as const,
            title: "Rotation Diagnostics",
            body: "Side-out efficiency across R1–R6 with explicit denominators and low-sample warnings.",
          },
          {
            icon: ClipboardCheck,
            status: "Planned" as const,
            title: "Evidence-Backed Film & Drills",
            body: "Every coaching takeaway links directly to cited rally IDs for focused practice plans.",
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
              <p className="mt-2 text-sm text-slate-300">{card.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
