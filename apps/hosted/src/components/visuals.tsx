import { SYNTHETIC_ROTATIONS } from "@/lib/synthetic-data";

export function VolleyballCourtDiagram({ className = "" }: { className?: string }) {
  return (
    <figure
      className={`rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
          R3 Serve-Receive Map
        </span>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-300">
          Seam 5–6 Alert
        </span>
      </div>

      <svg
        viewBox="0 0 420 280"
        role="img"
        aria-label="Stylized top-down volleyball court showing Zones 1 through 6, net, 3-meter attack line, 3-passer receive formation, and highlighted Seam 5-6 vulnerability in Rotation 3"
        className="h-auto w-full rounded-xl bg-slate-950"
      >
        {/* Outer court boundary */}
        <rect
          x="20"
          y="20"
          width="380"
          height="240"
          rx="8"
          fill="#0b1529"
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Net (top edge) */}
        <line x1="12" y1="36" x2="408" y2="36" stroke="#38bdf8" strokeWidth="4" />
        <text
          x="210"
          y="30"
          textAnchor="middle"
          fill="#7dd3fc"
          fontSize="10"
          fontFamily="monospace"
          letterSpacing="2"
        >
          NET
        </text>

        {/* 3m Attack line */}
        <line
          x1="20"
          y1="112"
          x2="400"
          y2="112"
          stroke="#475569"
          strokeWidth="1.5"
          strokeDasharray="6 5"
        />
        <text
          x="392"
          y="106"
          textAnchor="end"
          fill="#94a3b8"
          fontSize="9"
          fontFamily="monospace"
        >
          3M ATTACK LINE
        </text>

        {/* Zone divider guides */}
        <line x1="147" y1="36" x2="147" y2="260" stroke="#1e293b" strokeWidth="1" />
        <line x1="273" y1="36" x2="273" y2="260" stroke="#1e293b" strokeWidth="1" />

        {/* Zone labels (Front: 4, 3, 2 | Back: 5, 6, 1) */}
        {[
          { label: "Z4", x: 36, y: 56 },
          { label: "Z3", x: 162, y: 56 },
          { label: "Z2", x: 288, y: 56 },
          { label: "Z5", x: 36, y: 132 },
          { label: "Z6", x: 162, y: 132 },
          { label: "Z1", x: 288, y: 132 },
        ].map((z) => (
          <text
            key={z.label}
            x={z.x}
            y={z.y}
            fill="#64748b"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="600"
          >
            {z.label}
          </text>
        ))}

        {/* Highlighted Seam 5-6 vulnerability zone */}
        <ellipse
          cx="148"
          cy="196"
          rx="42"
          ry="34"
          fill="#f59e0b"
          fillOpacity="0.18"
          stroke="#fbbf24"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        <text
          x="148"
          y="194"
          textAnchor="middle"
          fill="#fcd34d"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
        >
          SEAM 5–6
        </text>
        <text
          x="148"
          y="207"
          textAnchor="middle"
          fill="#fde68a"
          fontSize="9"
          fontFamily="monospace"
        >
          SR 1.52
        </text>

        {/* Opponent float-serve trajectory arrow */}
        <path
          d="M 240 24 Q 190 95 154 166"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <polygon points="154,168 150,157 161,161" fill="#fbbf24" />

        {/* 3-Passer Receive Formation + Setter */}
        {/* Libero #15 in Z5 */}
        <circle cx="92" cy="202" r="16" fill="#0284c7" stroke="#7dd3fc" strokeWidth="2" />
        <text x="92" y="206" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          #15
        </text>
        <text x="92" y="232" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
          LIB
        </text>

        {/* OH #12 in Z6 */}
        <circle cx="206" cy="212" r="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
        <text x="206" y="216" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          #12
        </text>
        <text x="206" y="242" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
          OH
        </text>

        {/* DS/OH in Z1 */}
        <circle cx="322" cy="198" r="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
        <text x="322" y="202" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700">
          #9
        </text>
        <text x="322" y="228" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
          OPP
        </text>

        {/* Setter #7 releasing to target */}
        <circle cx="242" cy="78" r="14" fill="#065f46" stroke="#34d399" strokeWidth="2" />
        <text x="242" y="82" textAnchor="middle" fill="#ecfdf5" fontSize="10" fontWeight="700">
          #7
        </text>
        <text x="266" y="82" fill="#6ee7b7" fontSize="9" fontFamily="monospace">
          SETTER
        </text>
      </svg>

      <figcaption className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>Fictional example • Float serves targeting Seam 5–6</span>
        <span className="font-mono text-sky-300">R-014, R-029, R-041</span>
      </figcaption>
    </figure>
  );
}

export function RotationSideOutChart({ className = "" }: { className?: string }) {
  return (
    <figure
      className={`rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
          Side-Out % by Rotation
        </span>
        <span className="font-mono text-[11px] text-slate-400">Synthetic Match</span>
      </div>

      <svg
        viewBox="0 0 420 260"
        role="img"
        aria-label="Bar chart of side-out percentages across Rotations R1 through R6, showing R3 at 41 percent as the primary bottleneck compared to 55 to 68 percent in other rotations"
        className="h-auto w-full rounded-xl bg-slate-950 p-2"
      >
        {/* 50% benchmark line */}
        <line
          x1="48"
          y1="115"
          x2="400"
          y2="115"
          stroke="#475569"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <text x="42" y="118" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">
          50%
        </text>
        <text x="42" y="42" textAnchor="end" fill="#64748b" fontSize="9" fontFamily="monospace">
          80%
        </text>
        <text x="42" y="218" textAnchor="end" fill="#64748b" fontSize="9" fontFamily="monospace">
          0%
        </text>

        {/* Baseline */}
        <line x1="48" y1="215" x2="400" y2="215" stroke="#334155" strokeWidth="1.5" />

        {SYNTHETIC_ROTATIONS.map((rot, idx) => {
          const x = 66 + idx * 56;
          const maxBarHeight = 175;
          const barHeight = Math.round((rot.sideOutPct / 80) * maxBarHeight);
          const y = 215 - barHeight;
          const isAlert = rot.sideOutPct < 50;
          return (
            <g key={rot.rotation}>
              <rect
                x={x}
                y={y}
                width="34"
                height={barHeight}
                rx="6"
                fill={isAlert ? "#f59e0b" : "#38bdf8"}
                fillOpacity={isAlert ? "0.9" : "0.85"}
              />
              <text
                x={x + 17}
                y={y - 8}
                textAnchor="middle"
                fill={isAlert ? "#fcd34d" : "#e0f2fe"}
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                {rot.sideOutPct}%
              </text>
              <text
                x={x + 17}
                y="234"
                textAnchor="middle"
                fill={isAlert ? "#fcd34d" : "#cbd5e1"}
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                {rot.rotation}
              </text>
              <text
                x={x + 17}
                y="248"
                textAnchor="middle"
                fill="#64748b"
                fontSize="9"
                fontFamily="monospace"
              >
                {rot.sideOutWon}/{rot.sideOutAttempts}
              </text>
            </g>
          );
        })}
      </svg>

      <figcaption className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>Box score: .240 hitting</span>
        <span className="font-medium text-amber-300">R3 bottleneck: 41% (9/22)</span>
      </figcaption>
    </figure>
  );
}

export function LocalFirstFlowGraphic({ className = "" }: { className?: string }) {
  return (
    <figure
      className={`rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 ${className}`}
    >
      <svg
        viewBox="0 0 860 190"
        role="img"
        aria-label="Three-node architecture flow: Gym Local Engine (Offline-capable, authoritative) connects via Opt-In Outbound HTTPS (Default OFF) to the Coach Portal and Separate Authorized Tagging Workspace"
        className="h-auto w-full"
      >
        {/* Node 1: Local Engine */}
        <rect
          x="10"
          y="22"
          width="245"
          height="146"
          rx="14"
          fill="#0b1529"
          stroke="#10b981"
          strokeWidth="2"
        />
        <rect x="26" y="38" width="90" height="22" rx="11" fill="#064e3b" />
        <text x="71" y="53" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="monospace" fontWeight="700">
          AVAILABLE
        </text>
        <text x="26" y="86" fill="#f8fafc" fontSize="16" fontWeight="700">
          Gym Local Engine
        </text>
        <text x="26" y="109" fill="#94a3b8" fontSize="12">
          Offline scoring &amp; LAN views
        </text>
        <text x="26" y="130" fill="#6ee7b7" fontSize="11" fontFamily="monospace">
          Raw video &amp; PII stay local
        </text>

        {/* Arrow 1 -> 2 */}
        <line x1="255" y1="95" x2="318" y2="95" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="6 4" />
        <polygon points="322,95 312,89 312,101" fill="#38bdf8" />

        {/* Node 2: Opt-in HTTPS Gate */}
        <rect
          x="324"
          y="22"
          width="212"
          height="146"
          rx="14"
          fill="#0f172a"
          stroke="#f59e0b"
          strokeWidth="2"
        />
        <rect x="340" y="38" width="104" height="22" rx="11" fill="#451a03" />
        <text x="392" y="53" textAnchor="middle" fill="#fcd34d" fontSize="10" fontFamily="monospace" fontWeight="700">
          DEFAULT: OFF
        </text>
        <text x="340" y="86" fill="#f8fafc" fontSize="16" fontWeight="700">
          Opt-In HTTPS
        </text>
        <text x="340" y="109" fill="#94a3b8" fontSize="12">
          Outbound only • Preview first
        </text>
        <text x="340" y="130" fill="#fcd34d" fontSize="11" fontFamily="monospace">
          Instant token revocation
        </text>

        {/* Arrow 2 -> 3 */}
        <line x1="536" y1="95" x2="599" y2="95" stroke="#38bdf8" strokeWidth="2.5" />
        <polygon points="603,95 593,89 593,101" fill="#38bdf8" />

        {/* Node 3: Hosted Portal */}
        <rect
          x="605"
          y="22"
          width="245"
          height="146"
          rx="14"
          fill="#0b1529"
          stroke="#38bdf8"
          strokeWidth="2"
        />
        <rect x="621" y="38" width="66" height="22" rx="11" fill="#0c4a6e" />
        <text x="654" y="53" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontFamily="monospace" fontWeight="700">
          PILOT
        </text>
        <text x="621" y="86" fill="#f8fafc" fontSize="16" fontWeight="700">
          Coach Portal &amp; Tagging
        </text>
        <text x="621" y="109" fill="#94a3b8" fontSize="12">
          Role-scoped live reports
        </text>
        <text x="621" y="130" fill="#7dd3fc" fontSize="11" fontFamily="monospace">
          Separate clip-tag consent
        </text>
      </svg>
    </figure>
  );
}
