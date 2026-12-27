import { AlertTriangle, ChevronDown } from "lucide-react";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Privacy Policy (Draft)",
  description:
    "Draft GamePath Privacy Policy aligned with our local-first privacy boundary. Pending formal legal review.",
  path: "/legal/privacy",
});

const SECTIONS = [
  {
    title: "1. Local-First Default",
    body: "The local GamePath engine is authoritative for live capture and private AI. External publication is OFF by default; no raw video, athlete records, medical details, or identifiable information leaves the local network without explicit opt-in.",
  },
  {
    title: "2. Public Website Inquiry Forms",
    body: "Contact and demo forms collect only minimal fields (name, email, optional org/role, message, consent) solely to respond. Do not submit student-athlete PII, medical info, or video through public forms.",
  },
  {
    title: "3. Opt-In Publication & Separate Consent Scopes",
    body: "Publishing identifiable data requires organization authorization and applicable athlete/guardian permissions. Consent for live reports, private remote video annotation, org-specific training, and shared commercial training are recorded separately.",
  },
  {
    title: "4. No Hosted AI on Athlete Records",
    body: "GamePath does not send athlete records or identifiable student data to third-party hosted AI services.",
  },
  {
    title: "5. Revocation, Deletion & Retention",
    body: "Revoking credentials immediately stops future external access and triggers deletion/retention workflows. Copies previously downloaded by authorized viewers cannot necessarily be recalled.",
  },
] as const;

export default function LegalPrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 text-xs text-amber-100">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
        <p>
          <strong>Draft Pending Legal Review:</strong> Pre-launch working draft for M1 preview.
          Does not represent a claim of automatic FERPA, COPPA, or statutory compliance.
        </p>
      </div>

      <h1 className="mt-6 text-3xl font-bold text-slate-50">Privacy Policy (Draft)</h1>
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
