import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Portal Sign In (Pilot Gate)",
  description:
    "GamePath hosted portal authentication is gated for the upcoming M2 controlled pilot rollout.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-300">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <StatusBadge status="Pilot" />
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Hosted Portal Sign-In Opens in M2 Pilot
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Authenticated portal sign-in (with email verification, organization scoping, and MFA for
          privileged roles) is being rolled out in Milestone M2. This M1 preview intentionally does
          not collect passwords or simulate authentication.
        </p>

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs leading-relaxed text-slate-300">
          <p className="flex items-center gap-2 font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Using the Local-First App?
          </p>
          <p className="mt-1 text-slate-400">
            The local GamePath scoring engine runs directly on your court-side computer with no
            hosted account required.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/request-demo"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            Request Pilot Access
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500"
          >
            About Invite-Only Accounts
          </Link>
        </div>
      </div>
    </section>
  );
}
