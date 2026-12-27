import Link from "next/link";
import { ChevronDown, FileCheck2, Lock, ServerOff, Shield } from "lucide-react";
import { LocalFirstFlowGraphic } from "@/components/visuals";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Privacy & Security",
  description:
    "Non-negotiable local-first privacy boundary: external sharing OFF by default, no hosted AI on athlete data, and separate consent scopes.",
  path: "/privacy-security",
});

export default function PrivacySecurityPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Split Hero with Bright Photo */}
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Privacy &amp; Security
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Student privacy built into the architecture.
          </h1>
          <p className="text-base text-slate-300">
            No raw video, athlete PII, or medical details leave your local network by default.
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-slate-700/80 shadow-xl">
            <img
              src="/images/coach-sideline.jpg"
              alt="Volleyball coach monitoring play from the sideline with a local tablet"
              className="h-56 w-full object-cover sm:h-64"
            />
          </div>
        </div>
      </div>

      <div className="mt-8">
        <LocalFirstFlowGraphic />
      </div>

      {/* 4 Crisp Pillars */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Lock,
            title: "Sharing OFF by Default",
            body: "Local capture works 100% offline; external sync is always opt-in.",
          },
          {
            icon: ServerOff,
            title: "Zero Open Ports",
            body: "No exposed local databases, Ollama instances, or LAN tokens.",
          },
          {
            icon: Shield,
            title: "No Hosted AI on PII",
            body: "Athlete records are never sent to third-party hosted AI models.",
          },
          {
            icon: FileCheck2,
            title: "Separate Consents",
            body: "Live stats, remote tagging, org training, and shared training stay separate.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <Icon className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-slate-100">{item.title}</h2>
              <p className="mt-1.5 text-sm text-slate-300">{item.body}</p>
            </div>
          );
        })}
      </div>

      {/* Expandable Deep-Dive Accordions */}
      <div className="mt-10 space-y-3">
        {[
          {
            title: "Publication Modes & Pre-Publish Preview",
            body: "Organizations control sharing per org, team, and match: OFF (default, zero outbound bytes), Scoreboard-Only (no roster identifiers), Approved Aggregate Stats (re-identification checked, including jersey numbers), or Approved Identified Stats & Rally Events (requires org and athlete/guardian permissions). Every sync shows an exact preview first.",
          },
          {
            title: "Access Control & Minor Protections",
            body: "Deny-by-default server-side authorization on every route and API request. Accounts are invite-only with expiration, revocation, verification, and MFA for privileged roles. No public rosters, no discoverable minor profiles, and recruiter access remains disabled until a separate consent workflow exists.",
          },
          {
            title: "Separate Video Annotation & Training Consent",
            body: "Explicitly authorized footage may be uploaded over HTTPS to a private encrypted annotation workspace for offsite taggers. Authorization for live reports, video annotation, organization-specific training, and shared commercial model training are recorded independently — none implies another.",
          },
          {
            title: "Revocation, Retention & Honest Limits",
            body: "Revoking credentials immediately halts future access and triggers hosted deletion/retention workflows. Previously downloaded copies saved by authorized viewers while access was active cannot necessarily be recalled. GamePath does not claim automatic FERPA or COPPA compliance; review our draft legal docs with your counsel.",
          },
        ].map((item) => (
          <details
            key={item.title}
            className="group rounded-xl border border-slate-800 bg-slate-900/60 px-5 py-4"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-100">
              <span>{item.title}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{item.body}</p>
          </details>
        ))}
      </div>

      <p className="mt-6 text-xs text-slate-400">
        See{" "}
        <Link href="/legal/privacy" className="text-sky-300 underline hover:text-sky-200">
          Privacy Policy (Draft)
        </Link>{" "}
        and{" "}
        <Link href="/legal/terms" className="text-sky-300 underline hover:text-sky-200">
          Terms of Service (Draft)
        </Link>
        .
      </p>
    </div>
  );
}
