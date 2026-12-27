import Link from "next/link";
import { ArrowRight, CloudUpload, Film, Laptop, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "How It Works",
  description:
    "Step-by-step walkthrough of GamePath's local-first scoring engine, opt-in outbound HTTPS publication, authenticated portal, and authorized remote annotation workspace.",
  path: "/how-it-works",
});

const WORKFLOW_STEPS = [
  {
    step: "Step 1",
    icon: Laptop,
    status: "Available" as const,
    title: "Capture live play on your local machine (offline-capable)",
    body: "Run GamePath on a court-side laptop. Score rallies, track clockwise rotations, libero swaps, substitutions, and challenges locally. Optional phones/tablets on the gym LAN can view the live scoreboard or keep a secondary stat book without touching the internet.",
    guardrail: "No inbound ports, local databases, or LAN tokens are ever exposed to the internet.",
  },
  {
    step: "Step 2",
    icon: CloudUpload,
    status: "Pilot" as const,
    title: "Opt in to outbound HTTPS publication (default OFF)",
    body: "When an organization authorizes external sharing, pair the local machine with a short-lived one-time code and scoped revocable token. Choose the exact publication mode per organization, team, and match — and inspect a preview of every field before sending.",
    guardrail: "Modes: OFF • Scoreboard-Only (no roster IDs) • Approved Aggregate • Approved Identified Stats.",
  },
  {
    step: "Step 3",
    icon: ShieldCheck,
    status: "Pilot" as const,
    title: "Review live & post-match reports in the authenticated portal",
    body: "Authorized coaches, statisticians, and administrators sign in to role-scoped views for teams, matches, and rally histories. Corrections, undos, and revocations propagate cleanly as versioned updates and tombstones.",
    guardrail: "Server-side deny-by-default authorization on every route and API request.",
  },
  {
    step: "Step 4",
    icon: Film,
    status: "Pilot" as const,
    title: "Separate authorized remote video annotation workspace",
    body: "When an organization separately authorizes footage for offsite tagging, selected clips are uploaded over HTTPS with checksums and metadata stripping to a private encrypted bucket. Qualified remote taggers work strictly on assigned tasks with blind duplicate checks and reviewer arbitration.",
    guardrail: "Annotation authorization is never implied by live report sharing; training consent is recorded separately.",
  },
] as const;

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
          Architecture Walkthrough
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          How data moves — and how it stays local until you say otherwise.
        </h1>
        <p className="text-lg leading-relaxed text-slate-300">
          Every stage of GamePath preserves local authority and explicit institutional consent.
          Local capture works completely disconnected; hosted workflows layer on cleanly via
          outbound HTTPS.
        </p>
      </div>

      <ol className="mt-12 space-y-6">
        {WORKFLOW_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.step}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
                    {item.step}
                  </span>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-50 sm:text-2xl">{item.title}</h2>
              <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {item.body}
              </p>
              <p className="mt-4 rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3 font-mono text-xs text-slate-300">
                Boundary: {item.guardrail}
              </p>
            </li>
          );
        })}
      </ol>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          href="/privacy-security"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Inspect Privacy &amp; Security Controls
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/request-demo"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
        >
          Request a Walkthrough
        </Link>
      </div>
    </div>
  );
}
