import { NextResponse } from "next/server";
import {
  checkRateLimit,
  createInquiryReference,
  validateInquiryPayload,
} from "@/lib/inquiries";
import { sendInquiryEmail } from "@/lib/inquiry-email";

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
    const spamId = createInquiryReference(result.data.kind);
    return NextResponse.json(
      {
        ok: true,
        id: spamId,
        inquiryId: spamId,
        delivered: false,
        message: "Thank you. Your inquiry has been received.",
      },
      { status: 202 },
    );
  }

  const inquiryId = createInquiryReference(result.data.kind);
  const emailResult = await sendInquiryEmail({ inquiryId, data: result.data });

  if (emailResult.configured && !emailResult.delivered) {
    return NextResponse.json(
      {
        ok: false,
        error: "We could not deliver your request right now. Please try again in a moment.",
      },
      { status: 502 },
    );
  }

  // Non-PII operational log only
  console.info(
    JSON.stringify({
      event: "inquiry_recorded",
      inquiryId,
      kind: result.data.kind,
      role: result.data.role,
      receivedAt: new Date().toISOString(),
      delivered: emailResult.delivered,
    }),
  );

  return NextResponse.json(
    {
      ok: true,
      id: inquiryId,
      inquiryId,
      delivered: emailResult.delivered,
      message: emailResult.delivered
        ? "Your request has been received and our team has been notified."
        : "Your request was validated locally (email delivery is not configured in this environment).",
    },
    { status: 200 },
  );
}
