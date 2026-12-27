import { CheckCircle2 } from "lucide-react";
import { InquiryForm } from "@/components/inquiry-form";
import { StatusBadge } from "@/components/status-badge";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Request a Demo",
  description:
    "Request a GamePath walkthrough or pilot evaluation. Pricing is request-demo only during controlled pilot rollout.",
  path: "/request-demo",
});

export default function RequestDemoPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
              Demo &amp; Pilot
            </span>
            <StatusBadge status="Pilot" />
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Request a GamePath Demo
          </h1>

          <p className="text-sm leading-relaxed text-slate-300">
            Pricing is <strong className="text-slate-100">request-demo only</strong> during
            controlled pilots. All demos run on synthetic data.
          </p>

          <ul className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-300">
            {[
              "Offline court-side volleyball scoring & rotations",
              "Opt-in HTTPS publication preview (default OFF)",
              "School governance, roles & separate tagging consent",
            ].map((pt) => (
              <li key={pt} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm kind="demo" submitLabel="Request Demo" />
        </div>
      </div>
    </div>
  );
}
