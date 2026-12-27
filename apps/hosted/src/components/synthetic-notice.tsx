import { FlaskConical } from "lucide-react";

export function SyntheticNotice({
  label = "Fictional / Synthetic Example Data",
  detail = "All team names, athlete names, rally numbers, and match figures shown below are fictional illustrations created for preview purposes. No real student-athlete data or footage is displayed.",
}: {
  label?: string;
  detail?: string;
}) {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-sky-500/30 bg-sky-950/35 px-4 py-3 text-sm text-sky-100"
    >
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-sky-200">{label}:</strong>{" "}
        <span className="text-slate-300">{detail}</span>
      </p>
    </div>
  );
}
