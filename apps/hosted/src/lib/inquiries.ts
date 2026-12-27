import crypto from "node:crypto";

export type InquiryKind = "contact" | "demo";

export const ALLOWED_ROLES = [
  "Coach",
  "Athletic Director",
  "Program Administrator",
  "Statistician",
  "Athlete / Guardian",
  "Other",
] as const;

export type InquiryRole = (typeof ALLOWED_ROLES)[number];

export interface InquiryPayload {
  kind: InquiryKind;
  name: string;
  email: string;
  organization?: string;
  role?: string;
  teamCount?: string;
  message: string;
  consent: boolean;
  website?: string; // honeypot
}

export interface ValidationSuccess {
  ok: true;
  spam: boolean;
  data: {
    kind: InquiryKind;
    name: string;
    email: string;
    organization: string;
    role: InquiryRole;
    teamCount: string;
    message: string;
    consent: true;
  };
}

export interface ValidationFailure {
  ok: false;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInquiryPayload(raw: unknown): ValidationSuccess | ValidationFailure {
  if (!raw || typeof raw !== "object") {
    return { ok: false, errors: { form: "Invalid request payload." } };
  }

  const input = raw as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const honeypot = typeof input.website === "string" ? input.website.trim() : "";
  if (honeypot.length > 0) {
    // Honeypot triggered: flag as spam without leaking validation details
    return {
      ok: true,
      spam: true,
      data: {
        kind: input.kind === "demo" ? "demo" : "contact",
        name: "",
        email: "",
        organization: "",
        role: "Other",
        teamCount: "",
        message: "",
        consent: true,
      },
    };
  }

  const kind: InquiryKind = input.kind === "demo" ? "demo" : "contact";
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const organization = typeof input.organization === "string" ? input.organization.trim() : "";
  const rawRole = typeof input.role === "string" ? input.role.trim() : "Coach";
  const teamCount = typeof input.teamCount === "string" ? input.teamCount.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const consent = input.consent === true;

  if (name.length < 2 || name.length > 120) {
    errors.name = "Please enter your name (2–120 characters).";
  }

  if (!EMAIL_RE.test(email) || email.length > 200) {
    errors.email = "Please enter a valid email address.";
  }

  if (organization.length > 160) {
    errors.organization = "Organization name must be 160 characters or fewer.";
  }

  if (kind === "demo" && organization.length < 2) {
    errors.organization = "Please enter your school, club, or program name.";
  }

  const role: InquiryRole = (ALLOWED_ROLES as readonly string[]).includes(rawRole)
    ? (rawRole as InquiryRole)
    : "Other";

  if (teamCount.length > 40) {
    errors.teamCount = "Team count must be 40 characters or fewer.";
  }

  if (message.length < 10 || message.length > 2000) {
    errors.message = "Please include a short message (10–2,000 characters).";
  }

  if (!consent) {
    errors.consent = "Please confirm consent so we can respond to your inquiry.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    spam: false,
    data: {
      kind,
      name,
      email,
      organization,
      role,
      teamCount,
      message,
      consent: true,
    },
  };
}

// In-memory sliding-window rate limiter for M1 preview API
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(clientKey: string, now = Date.now()): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const cutoff = now - RATE_WINDOW_MS;
  const existing = (rateBuckets.get(clientKey) ?? []).filter((ts) => ts > cutoff);

  if (existing.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = existing[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    rateBuckets.set(clientKey, existing);
    return { allowed: false, retryAfterSeconds };
  }

  existing.push(now);
  rateBuckets.set(clientKey, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimitStore(): void {
  rateBuckets.clear();
}

export function createInquiryReference(kind: InquiryKind): string {
  const prefix = kind === "demo" ? "GP-DEMO" : "GP-MSG";
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${token}`;
}
