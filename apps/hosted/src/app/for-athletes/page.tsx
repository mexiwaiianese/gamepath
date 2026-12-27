import Link from "next/link";
import { ArrowRight, LineChart, ShieldAlert, UserCheck } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { SyntheticNotice } from "@/components/synthetic-notice";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "For Athletes & Families",
  description:
    "Longitudinal, evidence-backed athlete development designed with strict youth-privacy protections: no public minor profiles and organization-approved access only.",
  path: "/for-athletes",
});

export default function ForAthletesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            For Athletes &amp; Guardians
          </span>
          <StatusBadge status="Pilot" />
          <StatusBadge status="Planned" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          Development backed by context — never public minor leaderboards.
        </h1>
        <p className="text-lg leading-relaxed text-slate-300">
          Athlete growth shouldn&apos;t be reduced to a single match&apos;s hitting percentage or
          exposed on public search engines. GamePath is designing longitudinal athlete views for
          private, organization-approved coaching conversations.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: LineChart,
            status: "Planned" as const,
            title: "Longitudinal Development Trends",
            body: "Track serve-receive consistency, transition efficiency, and rotation-specific strengths across a season with clear sample sizes.",
          },
          {
            icon: UserCheck,
            status: "Pilot" as const,
            title: "Organization-Approved Access Only",
            body: "Initial athlete profiles are restricted to organization-approved roles. Athletes and guardians see only records explicitly authorized for them.",
          },
          {
            icon: ShieldAlert,
            status: "Available" as const,
            title: "Zero Public Minor Profiles",
            body: "No public rosters, no discoverable youth profiles, and no recruiter marketplace enabled by default. Recruiting remains gated behind a future separate consent workflow.",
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

      <div className="mt-10 space-y-5">
        <SyntheticNotice
          label="Fictional Athlete Development Illustration"
          detail="Example below uses fictional player Maya Chen (#12, OH — North Valley High) to illustrate planned longitudinal evidence."
        />
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-sky-400">
                Planned View — /app/athletes/[id]
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-100">
                Maya Chen (#12, Outside Hitter) — Synthetic Season Snapshot
              </h2>
            </div>
            <StatusBadge status="Planned" />
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
              <p className="text-xs text-slate-400">In-System Kill Rate (Synthetic)</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-300">44%</p>
              <p className="mt-1 text-xs text-slate-400">n = 48 in-system swings</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
              <p className="text-xs text-slate-400">Out-of-System Error Rate (Synthetic)</p>
              <p className="mt-1 font-mono text-2xl font-bold text-amber-300">21%</p>
              <p className="mt-1 text-xs text-slate-400">n = 29 high-ball swings</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
              <p className="text-xs text-slate-400">Coaching Focus</p>
              <p className="mt-1 text-sm font-medium text-slate-100">
                High-hands tool / deep corner recycle on out-of-system sets
              </p>
              <p className="mt-1 text-xs text-slate-400">Cited rallies: R-014, R-029, R-041</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/privacy-security"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Read Our Privacy Protections
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
        >
          Ask a Question
        </Link>
      </div>
    </div>
  );
}
