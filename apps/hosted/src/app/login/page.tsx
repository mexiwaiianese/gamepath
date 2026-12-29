import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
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
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 md:grid-cols-12">
        <div className="flex items-center md:col-span-6">
          <img
            src="/images/volleyball-team-huddle.jpg?v=20261228"
            alt="Five smiling collegiate men's volleyball players posing together in front of the net after a match"
            className="aspect-video h-auto w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center p-8 md:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <Lock className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <StatusBadge status="Pilot" />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-50">
            Hosted Portal Sign-In Opens in M2
          </h1>
          <p className="mt-2.5 text-sm text-slate-300">
            Managed authentication and MFA launch in Milestone M2. This M1 preview does not collect
            passwords. The local scoring app runs on your machine without a hosted login.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/request-demo"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
            >
              Request Pilot Access
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/signup"
              className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500"
            >
              Invite-Only Info
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
