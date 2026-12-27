export type FeatureMaturity = "Available" | "Pilot" | "Planned";

export interface RotationSample {
  rotation: string;
  setterPos: string;
  sideOutWon: number;
  sideOutAttempts: number;
  sideOutPct: number;
  serveReceiveAvg: string;
  note: string;
  rallyRefs: string[];
}

export interface LineupSample {
  id: string;
  label: string;
  players: string;
  rallies: number;
  pointDiff: number;
  sideOutPct: number;
  sampleNote: string;
}

export interface FeatureRow {
  capability: string;
  area: "Local Engine" | "Hosted Portal" | "Annotation & Training" | "Intelligence";
  maturity: FeatureMaturity;
  summary: string;
}

export const SYNTHETIC_MATCH_LABEL =
  "Fictional Example Match — North Valley High vs. Ridgeline Prep (Synthetic Data)";

export const SYNTHETIC_BOX_SCORE = {
  team: "North Valley High (Fictional)",
  opponent: "Ridgeline Prep (Fictional)",
  setsScore: "1–2 (25–21, 22–25, 19–25)",
  kills: 38,
  attackErrors: 14,
  attempts: 100,
  hittingPct: ".240",
  aces: 6,
  serveErrors: 8,
  blocks: 7,
  digs: 44,
  summaryObservation:
    "On a standard box score, .240 hitting and 44 digs look solid — giving little clue why Sets 2 and 3 slipped away.",
};

export const SYNTHETIC_ROTATIONS: readonly RotationSample[] = [
  {
    rotation: "R1",
    setterPos: "Setter in Zone 1",
    sideOutWon: 15,
    sideOutAttempts: 22,
    sideOutPct: 68,
    serveReceiveAvg: "2.27",
    note: "Clean first-ball side-out via outside pipe and quick middle.",
    rallyRefs: ["R-003", "R-018", "R-044"],
  },
  {
    rotation: "R2",
    setterPos: "Setter in Zone 6",
    sideOutWon: 13,
    sideOutAttempts: 22,
    sideOutPct: 59,
    serveReceiveAvg: "2.05",
    note: "Steady transition; opponent right-side block sealed line twice.",
    rallyRefs: ["R-009", "R-031"],
  },
  {
    rotation: "R3",
    setterPos: "Setter in Zone 5",
    sideOutWon: 9,
    sideOutAttempts: 22,
    sideOutPct: 41,
    serveReceiveAvg: "1.52",
    note: "Primary bottleneck: float serves to seam 5–6 forced out-of-system high balls (7 of 14 team attack errors occurred here).",
    rallyRefs: ["R-014", "R-029", "R-041", "R-058"],
  },
  {
    rotation: "R4",
    setterPos: "Setter in Zone 4",
    sideOutWon: 14,
    sideOutAttempts: 22,
    sideOutPct: 64,
    serveReceiveAvg: "2.18",
    note: "Three front-row attackers created open single-block looks.",
    rallyRefs: ["R-021", "R-049"],
  },
  {
    rotation: "R5",
    setterPos: "Setter in Zone 3",
    sideOutWon: 13,
    sideOutAttempts: 21,
    sideOutPct: 62,
    serveReceiveAvg: "2.10",
    note: "Balanced distribution; libero covered tips consistently.",
    rallyRefs: ["R-025", "R-052"],
  },
  {
    rotation: "R6",
    setterPos: "Setter in Zone 2",
    sideOutWon: 11,
    sideOutAttempts: 20,
    sideOutPct: 55,
    serveReceiveAvg: "1.95",
    note: "Service pressure held; two transition timing errors late in Set 3.",
    rallyRefs: ["R-036", "R-063"],
  },
] as const;

export const SYNTHETIC_LINEUPS: readonly LineupSample[] = [
  {
    id: "lineup-a",
    label: "Lineup A — 3-Passer Receive with Libero in Zone 5",
    players: "Maya Chen (#12 OH), Elena Ruiz (#7 S), Jordan Brooks (#4 MB), Tessa Kim (#15 L)",
    rallies: 34,
    pointDiff: 8,
    sideOutPct: 67,
    sampleNote: "n = 34 rallies (synthetic match fixture)",
  },
  {
    id: "lineup-b",
    label: "Lineup B — Double-Sub Front Row (Late Set 2 & Set 3)",
    players: "Samira Patel (#9 OPP), Avery Cole (#2 S), Jordan Brooks (#4 MB), Tessa Kim (#15 L)",
    rallies: 14,
    pointDiff: -4,
    sideOutPct: 43,
    sampleNote: "Low sample (n = 14 rallies) — shown with caution rather than overclaiming",
  },
] as const;

export const SYNTHETIC_INTERPRETATION_STEPS = [
  {
    stage: "1. What Happened",
    headline: "North Valley dropped 13 of 22 receive rallies in Rotation 3 (41% side-out vs. 62% team average across other rotations).",
    evidence: "Denominator: 22 receive rallies in R3 • Cited rallies: R-014, R-029, R-041, R-058 (synthetic).",
  },
  {
    stage: "2. Why It Matters",
    headline: "Half of the team's total attack errors (7 of 14) came immediately after out-of-system passes in R3, erasing an otherwise strong .240 hitting line.",
    evidence: "Serve-receive average fell from 2.11 to 1.52 when Ridgeline floated into the 5–6 seam.",
  },
  {
    stage: "3. What to Consider Next",
    headline: "Test shifting the libero (Tessa Kim, #15) to take the 5–6 seam in R3 or running a high-percentage safety shot from the left pin until pass quality stabilizes.",
    evidence: "Coach decision support only — recommendations always display sample size, denominator, and raw rally references.",
  },
] as const;

export const FEATURE_MATURITY_MATRIX: readonly FeatureRow[] = [
  {
    capability: "Local-first live court scoring & offline operation",
    area: "Local Engine",
    maturity: "Available",
    summary: "Runs on the local computer with zero internet requirement; full match capture, undo, challenges, and local persistence.",
  },
  {
    capability: "Clockwise side-out rotation, libero & substitution tracking",
    area: "Local Engine",
    maturity: "Available",
    summary: "Deterministic rally engine tracking serve state, clockwise rotations, substitutions, libero replacements, and blocked attack recovery.",
  },
  {
    capability: "LAN live scoreboard & secondary stat book",
    area: "Local Engine",
    maturity: "Available",
    summary: "Local-network phone/tablet observer and secondary scorer sessions without exposing local ports to the public internet.",
  },
  {
    capability: "Authenticated hosted portal (orgs, teams, roles, audit log)",
    area: "Hosted Portal",
    maturity: "Pilot",
    summary: "Invite-only multi-tenant portal with server-side RBAC, organization scoping, MFA for privileged roles, and deny-by-default isolation.",
  },
  {
    capability: "Opt-in outbound HTTPS live match publication (default OFF)",
    area: "Hosted Portal",
    maturity: "Pilot",
    summary: "Paired local-to-hosted sync with pre-publish preview, scoreboard-only or approved stat modes, idempotent outbox, and instant revocation.",
  },
  {
    capability: "Authorized remote video annotation & reviewer queue",
    area: "Annotation & Training",
    maturity: "Pilot",
    summary: "Private encrypted clip workspace for explicitly authorized footage, blind duplicate tagging, reviewer disagreement resolution, and dataset lineage.",
  },
  {
    capability: "Deterministic rotation, lineup & evidence-linked recommendations",
    area: "Intelligence",
    maturity: "Planned",
    summary: "Shared analytics package surfacing side-out %, lineup differentials, sample-size/confidence guards, and clickable rally evidence.",
  },
  {
    capability: "Longitudinal athlete profiles (org-approved roles only)",
    area: "Intelligence",
    maturity: "Planned",
    summary: "Authorized multi-season athlete development views; zero public minor profiles or discoverable rosters by default.",
  },
  {
    capability: "Additional sports & spatial/video-assisted workflows",
    area: "Intelligence",
    maturity: "Planned",
    summary: "Sport-extensible domain schema beyond volleyball and future model-assisted pre-tagging only after validation gates.",
  },
] as const;
