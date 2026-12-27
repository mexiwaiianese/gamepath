import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { SyntheticNotice } from "@/components/synthetic-notice";
import { buildPageMetadata } from "@/lib/site-config";
import {
  SYNTHETIC_BOX_SCORE,
  SYNTHETIC_INTERPRETATION_STEPS,
  SYNTHETIC_LINEUPS,
  SYNTHETIC_MATCH_LABEL,
  SYNTHETIC_ROTATIONS,
} from "@/lib/synthetic-data";

export const metadata = buildPageMetadata({
  title: "Local-First Volleyball & Sports Intelligence",
  description:
    "Understand what happened, why it matters, and what to consider next. Evidence-backed rotation, lineup, and side-out interpretation built on a local-first engine.",
  path: "/",
});

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-slate-900/70 via-slate-950 to-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-200">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>Local-First Live Engine</span>
                <span aria-hidden="true" className="text-slate-500">•</span>
                <span>Initial Sport: Volleyball</span>
                <span aria-hidden="true" className="text-slate-500">•</span>
                <span>External Sharing Default OFF</span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
                Understand what happened,{" "}
                <span className="text-sky-400">why it matters</span>, and what to consider next.
              </h1>

              <p className="max-w-2xl text-lg leading-relaxed text-slate-300">
                GamePath is built for programs that want more than raw box-score totals. Start
                with an offline-capable local court engine, keep athlete records and video on your
                own network by default, and opt in to evidence-backed rotation, lineup, and
                side-out interpretation.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/request-demo"
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  Request a Demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/product"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  Explore the Product
                </Link>
                <Link
                  href="/privacy-security"
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-sky-300 transition hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Read our privacy boundary
                </Link>
              </div>
            </div>

            {/* Hero side card: 3-step narrative */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-sky-950/30">
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-sky-400">
                      Contextual Interpretation
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-100">
                      {SYNTHETIC_BOX_SCORE.team} vs. {SYNTHETIC_BOX_SCORE.opponent}
                    </p>
                  </div>
                  <StatusBadge status="Planned" />
                </div>

                <div className="mt-4 space-y-4">
                  {SYNTHETIC_INTERPRETATION_STEPS.map((step) => (
                    <div
                      key={step.stage}
                      className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-4"
                    >
                      <p className="font-mono text-xs font-semibold uppercase tracking-wide text-sky-300">
                        {step.stage}
                      </p>
                      <p className="mt-1 text-sm font-medium leading-snug text-slate-100">
                        {step.headline}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-400">{step.evidence}</p>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-[11px] text-slate-400">
                  Fictional match example (synthetic data). Traditional stats remain visible as
                  supporting evidence alongside every recommendation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Box Score vs. Contextual Interpretation */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            Beyond Box-Score Totals
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Traditional stats show the scoreboard. Context shows the rotation that swung the set.
          </h2>
          <p className="text-base leading-relaxed text-slate-300">
            Traditional volleyball statistics stay familiar and accessible as supporting evidence,
            while rotation-level side-out rates and lineup combinations highlight where a match
            actually turned.
          </p>
        </div>

        <div className="mt-6">
          <SyntheticNotice label={SYNTHETIC_MATCH_LABEL} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Traditional Box Score Column */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-100">Traditional Box Score</h3>
              <StatusBadge status="Available" />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Result: {SYNTHETIC_BOX_SCORE.setsScore}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: "Hitting %", value: SYNTHETIC_BOX_SCORE.hittingPct },
                { label: "Kills", value: String(SYNTHETIC_BOX_SCORE.kills) },
                { label: "Attack Errors", value: String(SYNTHETIC_BOX_SCORE.attackErrors) },
                { label: "Aces / SE", value: `${SYNTHETIC_BOX_SCORE.aces} / ${SYNTHETIC_BOX_SCORE.serveErrors}` },
                { label: "Team Blocks", value: String(SYNTHETIC_BOX_SCORE.blocks) },
                { label: "Digs", value: String(SYNTHETIC_BOX_SCORE.digs) },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                >
                  <dt className="text-xs text-slate-400">{stat.label}</dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-slate-100">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
              <strong className="text-slate-100">What totals hide:</strong>{" "}
              {SYNTHETIC_BOX_SCORE.summaryObservation}
            </div>
          </div>

          {/* Contextual Rotation & Lineup Column */}
          <div className="rounded-2xl border border-sky-500/30 bg-slate-900/75 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-slate-100">
                Rotation Side-Out &amp; Lineup Context
              </h3>
              <StatusBadge status="Planned" />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Deterministic side-out rates by rotation with explicit denominators (fictional fixture)
            </p>

            <div className="mt-5 space-y-3">
              {SYNTHETIC_ROTATIONS.map((rot) => {
                const isBottleneck = rot.sideOutPct < 50;
                return (
                  <div
                    key={rot.rotation}
                    className={`rounded-xl border p-3.5 ${
                      isBottleneck
                        ? "border-amber-500/40 bg-amber-950/20"
                        : "border-slate-800 bg-slate-950/70"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                          {rot.rotation}
                        </span>
                        <span className="text-sm font-medium text-slate-200">{rot.setterPos}</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-xs">
                        <span className={isBottleneck ? "font-bold text-amber-300" : "text-emerald-300"}>
                          {rot.sideOutPct}% side-out ({rot.sideOutWon}/{rot.sideOutAttempts})
                        </span>
                        <span className="text-slate-400">SR {rot.serveReceiveAvg}</span>
                      </div>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          isBottleneck ? "bg-amber-400" : "bg-sky-400"
                        }`}
                        style={{ width: `${rot.sideOutPct}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-300">{rot.note}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {SYNTHETIC_LINEUPS.map((lineup) => (
                <div
                  key={lineup.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-100">{lineup.label}</p>
                    <span
                      className={`font-mono text-xs font-bold ${
                        lineup.pointDiff >= 0 ? "text-emerald-300" : "text-amber-300"
                      }`}
                    >
                      {lineup.pointDiff >= 0 ? `+${lineup.pointDiff}` : lineup.pointDiff} pts
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{lineup.players}</p>
                  <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                    {lineup.sideOutPct}% side-out • {lineup.sampleNote}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Local-First Privacy Callout */}
      <section className="border-y border-slate-800/80 bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-3">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Non-Negotiable Privacy Boundary
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                Local-first by architecture, not as an afterthought.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Your live court engine runs on your own machine and stays fully functional offline.
                External publication is an explicit opt-in capability — never a default.
              </p>
              <Link
                href="/privacy-security"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 hover:text-sky-200"
              >
                Review the full privacy boundary
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              {[
                {
                  icon: WifiOff,
                  title: "Offline-Capable Local Engine",
                  body: "Live scoring, rotations, substitutions, libero tracking, and local LAN observer views work with zero internet access.",
                },
                {
                  icon: Lock,
                  title: "Default External Publication: OFF",
                  body: "No raw video, athlete PII, or medical details leave your local network unless explicitly authorized and enabled.",
                },
                {
                  icon: Cpu,
                  title: "No Hosted AI on Athlete Data",
                  body: "Private AI stays local. Athlete records are not sent to third-party hosted AI services.",
                },
                {
                  icon: Layers,
                  title: "Separate Consent Scopes",
                  body: "Live report sharing, remote video annotation, org-specific training, and shared model training are recorded independently.",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-5"
                  >
                    <Icon className="h-5 w-5 text-sky-400" aria-hidden="true" />
                    <h3 className="mt-3 text-base font-semibold text-slate-100">{card.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{card.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Maturity Summary & CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {[
            {
              status: "Available" as const,
              title: "Local Court Engine",
              points: [
                "Offline volleyball match scoring & deterministic rally replay",
                "Clockwise side-out rotation, libero & substitution tracking",
                "Local LAN scoreboard & secondary stat book sessions",
              ],
            },
            {
              status: "Pilot" as const,
              title: "Hosted Portal & Remote Annotation",
              points: [
                "Invite-only organization & team portal with server-side RBAC",
                "Opt-in outbound HTTPS publication with pre-publish preview",
                "Private authorized clip annotation & reviewer disagreement queue",
              ],
            },
            {
              status: "Planned" as const,
              title: "Actionable Intelligence & Multi-Sport",
              points: [
                "Evidence-linked rotation & lineup recommendations with sample guards",
                "Longitudinal athlete views (organization-approved roles only)",
                "Additional sports and validated spatial/video workflows",
              ],
            },
          ].map((col) => (
            <div
              key={col.title}
              className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <BarChart3 className="h-5 w-5 text-sky-400" aria-hidden="true" />
                <StatusBadge status={col.status} />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-100">{col.title}</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                {col.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-sky-500/30 bg-gradient-to-r from-sky-950/50 via-slate-900 to-slate-900 p-8 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-slate-50">
              Interested in evaluating GamePath for your volleyball program?
            </h2>
            <p className="text-sm text-slate-300">
              Pricing is request-demo only while pilot programs are onboarded. We never share or
              publish real student data without explicit institutional authorization.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/request-demo"
              className="rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              Request Demo
            </Link>
            <Link
              href="/sports/volleyball"
              className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500"
            >
              Volleyball Showcase
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
