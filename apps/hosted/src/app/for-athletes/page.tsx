import Link from "next/link";
import { ArrowRight, LineChart, ShieldAlert, UserCheck } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "For Athletes & Families",
  description:
    "Private, organization-approved athlete development trends with zero public minor profiles.",
  path: "/for-athletes",
});

export default function ForAthletesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
              For Athletes &amp; Guardians
            </span>
            <StatusBadge status="Pilot" />
            <StatusBadge status="Planned" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Growth backed by context — never public minor profiles.
          </h1>
          <p className="text-base text-slate-300">
            Longitudinal athlete views are designed for private, organization-approved coaching
            conversations only.
          </p>
          <Link
            href="/privacy-security"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            See Privacy Protections
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-700/80 shadow-xl">
            <img
              src="/images/court-serve-receive.jpg"
              alt="Six volleyball players in a serve-receive formation facing the net on a hardwood court"
              className="aspect-video h-auto w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: LineChart,
            status: "Planned" as const,
            title: "Season Development",
            body: "Track serve-receive consistency and transition efficiency across a season with clear sample sizes.",
          },
          {
            icon: UserCheck,
            status: "Pilot" as const,
            title: "Org-Approved Access Only",
            body: "Initial access is restricted to organization-approved roles; athletes and guardians see only authorized records.",
          },
          {
            icon: ShieldAlert,
            status: "Available" as const,
            title: "Zero Public Youth Profiles",
            body: "No public rosters, no discoverable minor pages, and recruiting stays disabled until a separate consent workflow exists.",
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
