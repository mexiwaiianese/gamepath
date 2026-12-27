import { NextResponse } from "next/server";
import {
  checkRateLimit,
  createInquiryReference,
  validateInquiryPayload,
} from "@/lib/inquiries";

const MAX_BODY_BYTES = 16_384;

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Request body is too large." },
      { status: 413 },
    );
  }

  const rate = checkRateLimit(getClientKey(request));
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many submissions in a short period. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let parsed: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Request body is too large." },
        { status: 413 },
      );
    }
    parsed = JSON.parse(text);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const result = validateInquiryPayload(parsed);
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please correct the highlighted fields.",
        errors: result.errors,
      },
      { status: 400 },
    );
  }

  if (result.spam) {
    // Silent acceptance for honeypot hits so bots do not get feedback
    return NextResponse.json(
      {
        ok: true,
        inquiryId: createInquiryReference(result.data.kind),
        message: "Thank you. Your inquiry has been received.",
      },
      { status: 202 },
    );
  }

  const inquiryId = createInquiryReference(result.data.kind);

  // M1 preview sink: log non-PII operational metadata only (never log name, email, or message body)
  console.info(
    JSON.stringify({
      event: "m1_inquiry_recorded",
      inquiryId,
      kind: result.data.kind,
      role: result.data.role,
      receivedAt: new Date().toISOString(),
      externalDelivery: false,
    }),
  );

  return NextResponse.json(
    {
      ok: true,
      inquiryId,
      message:
        result.data.kind === "demo"
          ? "Your demo request has been validated and recorded in this M1 preview environment. No external email was sent."
          : "Your message has been validated and recorded in this M1 preview environment. No external email was sent.",
    },
    { status: 201 },
  );
}
