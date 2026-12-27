import Link from "next/link";
import { ArrowRight, CloudUpload, Film, Laptop } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { LocalFirstFlowGraphic } from "@/components/visuals";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "How It Works",
  description:
    "Visual flow from offline local court capture to opt-in outbound HTTPS publication and separate authorized remote video annotation.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
          How It Works
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-50">
          Local-first capture. Explicit opt-in sync.
        </h1>
        <p className="text-base text-slate-300">
          Nothing leaves your gym network until an organization pairs a device and turns sharing
          on.
        </p>
      </div>

      <div className="mt-8">
        <LocalFirstFlowGraphic />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Laptop,
            status: "Available" as const,
            title: "1. Capture Offline",
            body: "Score rallies, rotations, libero swaps, and challenges locally with optional gym-LAN views.",
          },
          {
            icon: CloudUpload,
            status: "Pilot" as const,
            title: "2. Preview & Sync",
            body: "Pair via one-time code, preview exact fields, and sync outbound over HTTPS (default OFF).",
          },
          {
            icon: Film,
            status: "Pilot" as const,
            title: "3. Separate Tagging",
            body: "Explicitly authorized clips go to a private encrypted queue with blind review — never bundled with live stats.",
          },
        ].map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <Icon className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <StatusBadge status={step.status} />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-100">{step.title}</h2>
              <p className="mt-2 text-sm text-slate-300">{step.body}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/privacy-security"
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Privacy &amp; Security
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/request-demo"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-slate-500"
        >
          Request Demo
        </Link>
      </div>
    </div>
  );
}
