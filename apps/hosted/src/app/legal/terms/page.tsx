import { AlertTriangle } from "lucide-react";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Terms of Service (Draft)",
  description:
    "Draft GamePath Terms of Service pending formal legal review and final trademark clearance.",
  path: "/legal/terms",
});

export default function LegalTermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 text-sm text-amber-100">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <p>
            <strong>Draft Document — Pending Legal Review:</strong> These Terms of Service are a
            working draft for the M1 preview site and have not yet been finalized by legal counsel.
            &ldquo;GamePath&rdquo; is a working name pending final trademark clearance.
          </p>
        </div>
      </div>

      <h1 className="mt-8 text-4xl font-bold tracking-tight text-slate-50">
        Terms of Service (Draft)
      </h1>
      <p className="mt-2 font-mono text-xs text-slate-400">
        Last updated: December 26, 2026 • Status: Draft for M1 Preview
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-300">
        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">1. Working Name &amp; Preview Scope</h2>
          <p>
            GamePath is a working name pending final trademark clearance. This public website
            presents synthetic demonstration data and transparent roadmap maturity labels
            (Available, Pilot, Planned) for informational and demo-request purposes only.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">
            2. Organization Authorization &amp; Responsibilities
          </h2>
          <p>
            Before enabling any opt-in hosted publication or remote video annotation feature,
            participating schools, clubs, or organizations are responsible for obtaining required
            institutional approvals and applicable athlete or guardian consents.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">
            3. Coaching Decision Support — No Guaranteed Outcomes
          </h2>
          <p>
            GamePath analytics and contextual interpretations are provided as coaching decision
            support backed by match statistics and rally references. GamePath makes no warranty of
            competitive outcomes, predictive accuracy, or automated officiating.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-100">4. Pricing &amp; Commercial Terms</h2>
          <p>
            Commercial pricing is request-demo only until finalized in a separate signed agreement
            between the participating organization and GamePath.
          </p>
        </section>
      </div>
    </article>
  );
}
