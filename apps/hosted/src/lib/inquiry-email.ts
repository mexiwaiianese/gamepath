import type { InquiryKind, InquiryRole } from "@/lib/inquiries";

export interface InquiryEmailData {
  kind: InquiryKind;
  name: string;
  email: string;
  organization: string;
  role: InquiryRole;
  teamCount: string;
  message: string;
}

export interface SendInquiryEmailResult {
  configured: boolean;
  delivered: boolean;
  status?: number;
}

const DEFAULT_TO_EMAIL = "nathan@dbx.dev";
const DEFAULT_FROM_EMAIL = "GamePath <inquiries@mailclubstudio.com>";
const DEFAULT_REPLY_TO_EMAIL = "gamepathpro@dbx.dev";
const RESEND_API_URL = "https://api.resend.com/emails";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildInquiryEmail(input: {
  inquiryId: string;
  data: InquiryEmailData;
}): { subject: string; text: string; html: string } {
  const { inquiryId, data } = input;
  const label = data.kind === "demo" ? "Demo Request" : "Contact";
  const orgSuffix = data.organization ? ` — ${data.organization}` : "";
  const subject = `[GamePath ${label}]${orgSuffix}`;

  const lines = [
    `Reference ID: ${inquiryId}`,
    `Inquiry Type: ${label}`,
    `Full Name: ${data.name}`,
    `Email: ${data.email}`,
    `Organization: ${data.organization || "(not provided)"}`,
    `Role: ${data.role}`,
    ...(data.teamCount ? [`Team Scope: ${data.teamCount}`] : []),
    "",
    "Message:",
    data.message,
  ];
  const text = lines.join("\n");

  const rows: Array<[string, string]> = [
    ["Reference ID", inquiryId],
    ["Inquiry Type", label],
    ["Full Name", data.name],
    ["Email", data.email],
    ["Organization", data.organization || "(not provided)"],
    ["Role", data.role],
    ...(data.teamCount ? ([["Team Scope", data.teamCount]] as Array<[string, string]>) : []),
  ];

  const rowsHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#334155;vertical-align:top;">${escapeHtml(k)}</td><td style="padding:6px 0;color:#0f172a;">${escapeHtml(v)}</td></tr>`,
    )
    .join("");

  const html = [
    `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;">`,
    `<h2 style="margin:0 0 12px;font-size:18px;color:#020817;">New GamePath ${escapeHtml(label)}</h2>`,
    `<table style="border-collapse:collapse;width:100%;font-size:14px;">${rowsHtml}</table>`,
    `<div style="margin-top:16px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:14px;white-space:pre-wrap;">${escapeHtml(data.message)}</div>`,
    `</div>`,
  ].join("");

  return { subject, text, html };
}

export async function sendInquiryEmail(
  input: { inquiryId: string; data: InquiryEmailData },
  fetchImpl: typeof fetch = fetch,
): Promise<SendInquiryEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { configured: false, delivered: false };
  }

  const toEmail = process.env.INQUIRY_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;
  const fromEmail = process.env.INQUIRY_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const replyToEmail = process.env.INQUIRY_REPLY_TO_EMAIL?.trim() || DEFAULT_REPLY_TO_EMAIL;
  const { subject, text, html } = buildInquiryEmail(input);

  try {
    const response = await fetchImpl(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: replyToEmail,
        subject,
        text,
        html,
      }),
    });

    if (response.ok) {
      return { configured: true, delivered: true, status: response.status };
    }

    console.error(
      JSON.stringify({
        event: "inquiry_email_delivery_failed",
        inquiryId: input.inquiryId,
        status: response.status,
      }),
    );
    return { configured: true, delivered: false, status: response.status };
  } catch {
    console.error(
      JSON.stringify({
        event: "inquiry_email_delivery_error",
        inquiryId: input.inquiryId,
      }),
    );
    return { configured: true, delivered: false };
  }
}
