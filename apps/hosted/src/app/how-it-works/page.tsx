import Link from "next/link";
import { ArrowRight } from "lucide-react";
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

      {/* 3 Visual Step Cards with Real UI & Action Photos */}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {[
          {
            img: "/images/ui-local-scorer.png",
            alt: "GamePath local court scorer UI",
            status: "Available" as const,
            title: "1. Capture Offline",
            body: "Score rallies, rotations, libero swaps, and challenges locally with optional gym-LAN views.",
          },
          {
            img: "/images/ui-stats-view.png",
            alt: "GamePath live match stats drawer",
            status: "Pilot" as const,
            title: "2. Preview & Sync",
            body: "Pair via one-time code, preview exact fields, and sync outbound over HTTPS (default OFF).",
          },
          {
            img: "/images/coach-sideline.jpg?v=20261228",
            alt: "Volleyball coach with a tablet watching a men's team prepare a forearm pass to receive a serve",
            status: "Pilot" as const,
            title: "3. Portal & Tagging",
            body: "Role-scoped coach reports plus a separate encrypted queue for explicitly authorized video clips.",
          },
        ].map((step) => (
          <div
            key={step.title}
            className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
          >
            <img src={step.img} alt={step.alt} className="aspect-video w-full object-cover object-top" />
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-100">{step.title}</h2>
                <StatusBadge status={step.status} />
              </div>
              <p className="mt-2 text-sm text-slate-300">{step.body}</p>
            </div>
          </div>
        ))}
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
