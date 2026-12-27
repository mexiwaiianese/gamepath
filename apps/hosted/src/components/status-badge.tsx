import type { FeatureMaturity } from "@/lib/synthetic-data";

const BADGE_STYLES: Record<FeatureMaturity, string> = {
  Available:
    "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  Pilot:
    "border-amber-500/40 bg-amber-500/15 text-amber-200",
  Planned:
    "border-slate-600/70 bg-slate-800/80 text-slate-300",
};

const DOT_STYLES: Record<FeatureMaturity, string> = {
  Available: "bg-emerald-400",
  Pilot: "bg-amber-400",
  Planned: "bg-slate-400",
};

export function StatusBadge({ status }: { status: FeatureMaturity }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${BADGE_STYLES[status]}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`}
      />
      {status}
    </span>
  );
}
