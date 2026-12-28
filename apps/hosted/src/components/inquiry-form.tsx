"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ALLOWED_ROLES, type InquiryKind } from "@/lib/inquiries";

interface InquiryFormProps {
  kind: InquiryKind;
  submitLabel: string;
}

export function InquiryForm({ kind, submitLabel }: InquiryFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState<string>("Coach");
  const [teamCount, setTeamCount] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    inquiryId: string;
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setFieldErrors({});

    // Quick client-side check before network call
    const localErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      localErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      localErrors.email = "Please enter a valid email address.";
    }
    if (kind === "demo" && organization.trim().length < 2) {
      localErrors.organization = "Please enter your school, club, or program name.";
    }
    if (message.trim().length < 10) {
      localErrors.message = "Please include a short message (at least 10 characters).";
    }
    if (!consent) {
      localErrors.consent = "Please confirm consent so we can respond to your inquiry.";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          name,
          email,
          organization,
          role,
          teamCount,
          message,
          consent,
          website,
        }),
      });

      const body = (await response.json().catch(() => null)) as
        | { ok?: boolean; id?: string; inquiryId?: string; delivered?: boolean; message?: string; errors?: Record<string, string>; error?: string }
        | null;

      if (!response.ok || !body?.ok) {
        if (body?.errors) {
          setFieldErrors(body.errors);
        }
        setServerError(
          body?.error ?? "We could not submit your request. Please check the highlighted fields and try again.",
        );
        return;
      }

      setConfirmation({
        inquiryId: body.id ?? body.inquiryId ?? "GP-RECEIVED",
        message:
          body.message ??
          "Thank you. Your request has been received and our team has been notified.",
      });
      setName("");
      setEmail("");
      setOrganization("");
      setTeamCount("");
      setMessage("");
      setConsent(false);
    } catch {
      setServerError("Network error while sending your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-6 text-slate-100"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-emerald-200">Inquiry received</h2>
            <p className="text-sm leading-relaxed text-slate-200">{confirmation.message}</p>
            <p className="font-mono text-xs text-emerald-300">
              Reference ID: {confirmation.inquiryId}
            </p>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="mt-2 inline-flex rounded-lg border border-emerald-500/40 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/15"
            >
              Submit another inquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8"
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Honeypot field — visually hidden from assistive tech and keyboard users */}
      <div hidden className="hidden sr-only" aria-hidden="true">
        <label htmlFor="inquiry-website">Website</label>
        <input
          id="inquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inquiry-name" className="block text-sm font-medium text-slate-200">
            Full name <span className="text-sky-400">*</span>
          </label>
          <input
            id="inquiry-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "inquiry-name-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            placeholder="Alex Morgan"
          />
          {fieldErrors.name && (
            <p id="inquiry-name-error" className="mt-1.5 text-xs text-rose-300">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inquiry-email" className="block text-sm font-medium text-slate-200">
            Work or school email <span className="text-sky-400">*</span>
          </label>
          <input
            id="inquiry-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "inquiry-email-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            placeholder="coach@northvalley.example"
          />
          {fieldErrors.email && (
            <p id="inquiry-email-error" className="mt-1.5 text-xs text-rose-300">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inquiry-org" className="block text-sm font-medium text-slate-200">
            School, club, or organization{" "}
            {kind === "demo" ? <span className="text-sky-400">*</span> : <span className="text-slate-400">(optional)</span>}
          </label>
          <input
            id="inquiry-org"
            name="organization"
            type="text"
            required={kind === "demo"}
            autoComplete="organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            aria-invalid={Boolean(fieldErrors.organization)}
            aria-describedby={fieldErrors.organization ? "inquiry-org-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            placeholder="North Valley High Athletics"
          />
          {fieldErrors.organization && (
            <p id="inquiry-org-error" className="mt-1.5 text-xs text-rose-300">
              {fieldErrors.organization}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="inquiry-role" className="block text-sm font-medium text-slate-200">
            Role
          </label>
          <select
            id="inquiry-role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-50 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
          >
            {ALLOWED_ROLES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {kind === "demo" && (
        <div>
          <label htmlFor="inquiry-teams" className="block text-sm font-medium text-slate-200">
            Approximate teams / season scope <span className="text-slate-400">(optional)</span>
          </label>
          <input
            id="inquiry-teams"
            name="teamCount"
            type="text"
            value={teamCount}
            onChange={(e) => setTeamCount(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            placeholder="e.g., 3 high school volleyball teams (Varsity, JV, Freshmen)"
          />
        </div>
      )}

      <div>
        <label htmlFor="inquiry-message" className="block text-sm font-medium text-slate-200">
          {kind === "demo" ? "What would you like to evaluate?" : "Message"}{" "}
          <span className="text-sky-400">*</span>
        </label>
        <textarea
          id="inquiry-message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? "inquiry-message-error" : undefined}
          className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
          placeholder={
            kind === "demo"
              ? "Tell us about your volleyball program, scoring setup, and whether you are interested in local scoring, hosted observer reports, or pilot participation."
              : "Share your question or feedback. Please do not include student-athlete personal data."
          }
        />
        {fieldErrors.message && (
          <p id="inquiry-message-error" className="mt-1.5 text-xs text-rose-300">
            {fieldErrors.message}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-start gap-3">
          <input
            id="inquiry-consent"
            name="consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={Boolean(fieldErrors.consent)}
            aria-describedby={fieldErrors.consent ? "inquiry-consent-error" : undefined}
            className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-sky-500 focus:ring-sky-400"
          />
          <label htmlFor="inquiry-consent" className="text-xs leading-relaxed text-slate-300">
            I consent to GamePath using the contact details above solely to respond to this
            inquiry, in accordance with the{" "}
            <Link href="/legal/privacy" className="text-sky-300 underline hover:text-sky-200">
              draft Privacy Policy
            </Link>
            . Please do not submit athlete medical details, student PII, or raw video here.
          </label>
        </div>
        {fieldErrors.consent && (
          <p id="inquiry-consent-error" className="mt-2 text-xs text-rose-300">
            {fieldErrors.consent}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          We use your contact details solely to respond to your GamePath inquiry.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
