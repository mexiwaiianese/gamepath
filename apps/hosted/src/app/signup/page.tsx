import Link from "next/link";
import { ArrowRight, KeyRound } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Invite-Only Signup",
  description:
    "GamePath hosted portal accounts are invite-only and scoped to authorized organizations.",
  path: "/signup",
  noIndex: true,
});

export default function SignupPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <StatusBadge status="Pilot" />
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Accounts Are Invite-Only
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          To protect youth and school organizations, GamePath does not offer open self-registration
          into hosted team portals. Every hosted account is provisioned through an explicit,
          expiring, revocable invitation tied to an authorized organization and role.
        </p>

        <ul className="mt-5 space-y-2 text-sm text-slate-300">
          <li>• Organizations approve their own coaches, statisticians, and observers.</li>
          <li>• Privileged administrators require multi-factor authentication (MFA).</li>
          <li>• No public rosters or discoverable minor profiles are created.</li>
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/request-demo"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            Request Organization Pilot
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </section>
  );
}
