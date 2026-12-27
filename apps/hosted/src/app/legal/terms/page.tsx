import { AlertTriangle, ChevronDown } from "lucide-react";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Terms of Service (Draft)",
  description:
    "Draft GamePath Terms of Service pending formal legal review and final trademark clearance.",
  path: "/legal/terms",
});

const SECTIONS = [
  {
    title: "1. Working Name & Preview Scope",
    body: "GamePath is a working name pending final trademark clearance. This preview displays synthetic data and transparent maturity badges (Available, Pilot, Planned) for evaluation only.",
  },
  {
    title: "2. Organization Authorization",
    body: "Before enabling any opt-in hosted publication or remote annotation feature, participating organizations must obtain institutional approval and applicable athlete/guardian permissions.",
  },
  {
    title: "3. Coaching Decision Support",
    body: "Analytics and contextual interpretations are coaching decision support backed by rally evidence. GamePath makes no warranty of competitive outcomes, predictive accuracy, or automated officiating.",
  },
  {
    title: "4. Pricing",
    body: "Commercial pricing is request-demo only until finalized in a separate signed agreement.",
  },
] as const;

export default function LegalTermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 text-xs text-amber-100">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
        <p>
          <strong>Draft Pending Legal Review:</strong> Working draft for M1 preview.
          &ldquo;GamePath&rdquo; is a working name pending final trademark clearance.
        </p>
      </div>

      <h1 className="mt-6 text-3xl font-bold text-slate-50">Terms of Service (Draft)</h1>
      <p className="mt-1 font-mono text-xs text-slate-400">Updated Dec 26, 2026 • M1 Preview</p>

      <div className="mt-6 space-y-3">
        {SECTIONS.map((s, i) => (
          <details
            key={s.title}
            open={i === 0}
            className="group rounded-xl border border-slate-800 bg-slate-900/60 px-5 py-4"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-slate-100">
              <span>{s.title}</span>
              <ChevronDown className="h-4 w-4 text-slate-400 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{s.body}</p>
          </details>
        ))}
      </div>
    </article>
  );
}
