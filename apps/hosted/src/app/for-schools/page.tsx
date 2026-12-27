import Link from "next/link";
import { ArrowRight, Building2, KeyRound, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "For Schools & Athletic Directors",
  description:
    "Multi-team governance, local-first privacy posture, and controlled pilot onboarding for schools, districts, and volleyball clubs.",
  path: "/for-schools",
});

export default function ForSchoolsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
          For Schools &amp; Programs
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          Program-wide intelligence with school-grade privacy governance.
        </h1>
        <p className="text-lg leading-relaxed text-slate-300">
          Athletic directors and IT teams shouldn&apos;t have to choose between modern coaching
          insights and protecting student-athletes. GamePath starts local-only and adds
          organization-controlled external sharing only when your school approves it.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Building2,
            status: "Pilot" as const,
            title: "Multi-Team & Season Governance",
            body: "Manage Varsity, JV, and Freshmen teams under one organization with per-team publication controls, role scoping, and audit logs.",
          },
          {
            icon: ShieldCheck,
            status: "Available" as const,
            title: "Zero Inbound IT Risk",
            body: "No open firewall ports, no exposed local databases, and no mandatory cloud upload of raw gym video or student records.",
          },
          {
            icon: KeyRound,
            status: "Pilot" as const,
            title: "Invite-Only Access & Consent Records",
            body: "Explicit expiring invitations, MFA for privileged administrators, and separate consent tracking for live reports vs. video annotation.",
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
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.body}</p>
            </div>
          );
        })}
      </div>

      <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-50">Controlled Pilot Onboarding</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
          Pricing and commercial packages are request-demo only during our pilot phase. Before any
          school enables external publication, we walk through local installation, consent
          documentation, publication previews, and revocation drills together.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/request-demo"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            Request School Pilot Info
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/privacy-security"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
          >
            Read Security Architecture
          </Link>
        </div>
      </section>
    </div>
  );
}
