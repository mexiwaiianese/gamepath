import { AlertTriangle } from "lucide-react";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Privacy Policy (Draft)",
  description:
    "Draft GamePath Privacy Policy aligned with our local-first privacy boundary. Pending formal legal review prior to public launch.",
  path: "/legal/privacy",
});

export default function LegalPrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 text-sm text-amber-100">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <p>
            <strong>Draft Document — Pending Legal Review:</strong> This Privacy Policy is a
            pre-launch working draft provided for M1 preview transparency. It has not yet been
            finalized by legal counsel and does not represent a claim of automatic FERPA, COPPA,
            or statutory compliance.
          </p>
        </div>
      </div>

      <h1 className="mt-8 text-4xl font-bold tracking-tight text-slate-50">
        Privacy Policy (Draft)
      </h1>
      <p className="mt-2 font-mono text-xs text-slate-400">
        Last updated: December 26, 2026 • Status: Draft for M1 Preview
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-300">
        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">1. Local-First Default</h2>
          <p>
            The GamePath local application is authoritative for live match capture and private AI.
            By default, external publication is OFF: no raw video, athlete records, medical
            details, or other identifiable information leaves the local network. A disconnected
            local installation remains fully functional.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">
            2. Information Collected on This Public Website
          </h2>
          <p>
            If you submit a contact or demo-request form, we collect only the minimal fields you
            provide (name, email address, optional organization/role, message, and explicit consent
            acknowledgment) solely to respond to your inquiry. Please do not submit student-athlete
            personal data, medical information, or video through public inquiry forms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">
            3. Opt-In Hosted Publication &amp; Separate Consent Scopes
          </h2>
          <p>
            When an organization explicitly enables hosted features, authorization is required
            before publishing identifiable athlete information, alongside applicable athlete or
            guardian permissions. Authorization for (a) live report publication, (b) private remote
            video annotation, (c) organization-specific model training, and (d) shared commercial
            model training are recorded separately; none is implied by another.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">
            4. No Hosted AI Processing of Athlete Records
          </h2>
          <p>
            GamePath does not send athlete records or identifiable student data to third-party
            hosted AI services.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">
            5. Revocation, Deletion &amp; Retention
          </h2>
          <p>
            Authorized organization administrators may revoke external publication or device
            credentials at any time. Revocation stops future external access and triggers hosted
            deletion/retention workflows. Please note that copies previously downloaded or exported
            by authorized viewers while access was active cannot necessarily be recalled.
          </p>
        </section>
      </div>
    </article>
  );
}
