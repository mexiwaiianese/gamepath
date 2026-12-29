import Link from "next/link";
import { ArrowRight, Building2, KeyRound, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "For Schools & Athletic Directors",
  description:
    "Multi-team governance, local-first privacy posture, and controlled pilot onboarding for schools and volleyball clubs.",
  path: "/for-schools",
});

export default function ForSchoolsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            For Schools &amp; Programs
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Program intelligence with school-grade privacy.
          </h1>
          <p className="text-base text-slate-300">
            Start local-only with zero IT firewall changes, then opt in to role-scoped portals
            when your administration approves.
          </p>
          <Link
            href="/request-demo"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            Request School Pilot
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-700/80 shadow-xl">
            <img
              src="/images/volleyball-setter-action.jpg"
              alt="Collegiate volleyball setter jumping to deliver a clean overhead set in a bright gymnasium"
              className="aspect-video h-auto w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Building2,
            status: "Pilot" as const,
            title: "Multi-Team Governance",
            body: "Manage Varsity, JV, and Freshmen under one org with per-team publication controls and audit logs.",
          },
          {
            icon: ShieldCheck,
            status: "Available" as const,
            title: "Zero Inbound IT Risk",
            body: "No open firewall ports, no exposed databases, and no mandatory cloud video upload.",
          },
          {
            icon: KeyRound,
            status: "Pilot" as const,
            title: "Invite-Only & Audited",
            body: "Expiring invitations, MFA for admins, and separate consent records for live stats vs. tagging.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <Icon className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <StatusBadge status={item.status} />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-100">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-300">{item.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
