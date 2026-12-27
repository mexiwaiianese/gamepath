import Link from "next/link";
import { AlertTriangle, CheckCircle2, FileCheck2, Lock, ServerOff, Shield } from "lucide-react";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Privacy & Security",
  description:
    "GamePath's non-negotiable local-first privacy boundary: default external publication OFF, no raw video or athlete PII leaving the LAN by default, and separate consent scopes.",
  path: "/privacy-security",
});

const BOUNDARY_PRINCIPLES = [
  {
    icon: Lock,
    title: "Default External Publication is OFF",
    detail:
      "External access is an explicit opt-in capability, never a reversal of the local-first default. A disconnected local installation remains fully functional for live scoring and local reports.",
  },
  {
    icon: ServerOff,
    title: "No Exposed Local Ports, Databases, or LAN Tokens",
    detail:
      "GamePath never asks schools to open inbound firewall ports or expose local Ollama instances, local databases, or LAN share tokens to the public internet. Authorized sync uses outbound HTTPS only.",
  },
  {
    icon: Shield,
    title: "No Athlete Data Sent to Hosted AI Services",
    detail:
      "Private AI stays on the local machine. Athlete names, records, medical notes, and identifiable footage are never forwarded to third-party hosted AI providers.",
  },
  {
    icon: FileCheck2,
    title: "Separate, Explicitly Recorded Consent Scopes",
    detail:
      "Four distinct authorizations are tracked separately and never bundled: (1) live report publication, (2) private remote video annotation, (3) organization-specific model training, and (4) shared commercial model training.",
  },
] as const;

export default function PrivacySecurityPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Non-Negotiable Privacy Boundary
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl">
          Built for youth and school sports, where student privacy is non-negotiable.
        </h1>
        <p className="text-lg leading-relaxed text-slate-300">
          No raw video, athlete records, medical details, or other identifiable information leaves
          the local network by default. Organizations control what — if anything — is ever
          published outside the gym.
        </p>
      </div>

      {/* Core principles */}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {BOUNDARY_PRINCIPLES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
            >
              <Icon className="h-6 w-6 text-emerald-400" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold text-slate-100">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Access Control & Publication Safeguards */}
      <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-50">
          Access Control, Minors Protection &amp; Publication Modes
        </h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-sky-300">
              Identity &amp; Multi-Tenant Isolation
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {[
                "Server-side deny-by-default authorization on every object and API request.",
                "Invite-only accounts with expiration, revocation, email verification, and MFA for privileged roles.",
                "No public rosters or discoverable minor profiles by default.",
                "Recruiter access disabled until a separate consent and sharing workflow exists.",
                "Sensitive reads, writes, and time-limited support access are audited.",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-sky-300">
              Publication Modes &amp; Re-Identification Checks
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {[
                "OFF (default): zero outbound publication bytes.",
                "Scoreboard-Only: set/match score and serve state only — zero roster identifiers.",
                "Approved Aggregate Statistics: checked for re-identification risks (including jersey numbers).",
                "Approved Identified Stats & Rally Events: requires organization authorization and applicable athlete/guardian permissions.",
                "Pre-publish preview displays the exact payload before anything leaves the local machine.",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Revocation & Honest Notice */}
      <section className="mt-8 rounded-2xl border border-amber-500/35 bg-amber-950/20 p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-amber-200">
              Revocation, Retention &amp; Honest Limits
            </h2>
            <p className="text-sm leading-relaxed text-slate-200">
              Revoking publication or device credentials immediately stops future external access
              and triggers hosted deletion and retention workflows. Because authorized viewers may
              have previously saved or exported copies while access was active, previously
              downloaded copies cannot necessarily be recalled after revocation — and we state that
              plainly up front.
            </p>
            <p className="text-xs text-slate-400">
              Note: GamePath does not claim automatic FERPA, COPPA, or institutional legal
              compliance. Schools and clubs should review our{" "}
              <Link href="/legal/privacy" className="text-sky-300 underline hover:text-sky-200">
                draft Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/legal/terms" className="text-sky-300 underline hover:text-sky-200">
                draft Terms of Service
              </Link>{" "}
              with their own counsel before enabling external sharing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
