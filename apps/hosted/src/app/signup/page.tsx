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
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 md:grid-cols-12">
        <div className="flex items-center md:col-span-6">
          <img
            src="/images/volleyball-setter-action.jpg"
            alt="Collegiate volleyball setter jumping to deliver a clean overhead set in a bright gymnasium"
            className="aspect-video h-auto w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center p-8 md:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <KeyRound className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <StatusBadge status="Pilot" />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-50">Accounts Are Invite-Only</h1>
          <p className="mt-2.5 text-sm text-slate-300">
            Hosted accounts are provisioned exclusively via expiring, revocable organization
            invitations — never open self-registration or public youth profiles.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/request-demo"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
            >
              Request Organization Pilot
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
