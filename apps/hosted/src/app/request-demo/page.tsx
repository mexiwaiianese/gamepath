import { CheckCircle2, Sparkles } from "lucide-react";
import { InquiryForm } from "@/components/inquiry-form";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Request a Demo",
  description:
    "Request a GamePath walkthrough or pilot evaluation for your volleyball program. Pricing is request-demo only during controlled pilot rollout.",
  path: "/request-demo",
});

export default function RequestDemoPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
              Demo &amp; Pilot Inquiries
            </span>
            <StatusBadge status="Pilot" />
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Request a GamePath Demo
          </h1>

          <p className="text-base leading-relaxed text-slate-300">
            Pricing is <strong className="text-slate-100">request-demo only</strong> while our
            commercial model and controlled school pilots are finalized. We&apos;ll walk through
            both the local-first scoring engine and the opt-in hosted portal using synthetic data.
          </p>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Sparkles className="h-4 w-4 text-sky-400" aria-hidden="true" />
              What we cover in a 25-minute demo
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
              {[
                "Live court-side volleyball scoring (offline-first, rotations, libero, challenges).",
                "How outbound HTTPS publication stays OFF by default and previews every shared field.",
                "Multi-team school governance, invite-only roles, and separate video annotation consent.",
                "Pilot timeline, hardware requirements, and institutional privacy review.",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm kind="demo" submitLabel="Request Demo" />
        </div>
      </div>
    </div>
  );
}
