import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, it } from "node:test";
import sitemap from "../src/app/sitemap";
import robots from "../src/app/robots";
import { POST as postInquiry } from "../src/app/api/inquiries/route";
import { metadata as loginMetadata } from "../src/app/login/page";
import { metadata as signupMetadata } from "../src/app/signup/page";
import {
  ALL_PUBLIC_SITE_ROUTES,
  NOINDEX_ROUTES,
  PUBLIC_INDEXABLE_ROUTES,
  SITE_URL,
} from "../src/lib/site-config";
import { resetRateLimitStore, validateInquiryPayload } from "../src/lib/inquiries";
import { buildInquiryEmail, escapeHtml, sendInquiryEmail } from "../src/lib/inquiry-email";

const APP_DIR = path.resolve(process.cwd(), "src/app");
const SRC_DIR = path.resolve(process.cwd(), "src");

function routeToPageFile(route: string): string {
  if (route === "/") {
    return path.join(APP_DIR, "page.tsx");
  }
  return path.join(APP_DIR, route.replace(/^\//, ""), "page.tsx");
}

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

describe("M1 Public Website — Routes & SEO Metadata", () => {
  it("implements all 14 required §4 public routes", () => {
    assert.equal(ALL_PUBLIC_SITE_ROUTES.length, 14);
    for (const route of ALL_PUBLIC_SITE_ROUTES) {
      const pageFile = routeToPageFile(route);
      assert.equal(
        fs.existsSync(pageFile),
        true,
        `Expected route page file to exist for ${route}: ${pageFile}`,
      );
      const src = fs.readFileSync(pageFile, "utf8");
      assert.match(src, /export default function /, `Route ${route} must export a default page`);
      assert.match(src, /export const metadata\b/, `Route ${route} must export SEO metadata`);
    }
  });

  it("includes ONLY the 12 public indexable routes in sitemap.xml and excludes /login, /signup, /app, /api", () => {
    const entries = sitemap();
    assert.equal(entries.length, PUBLIC_INDEXABLE_ROUTES.length);
    assert.equal(entries.length, 12);

    const urls = entries.map((e) => e.url);
    assert.ok(urls.includes(SITE_URL));
    assert.ok(urls.includes(`${SITE_URL}/sports/volleyball`));
    assert.ok(urls.includes(`${SITE_URL}/privacy-security`));
    assert.ok(urls.includes(`${SITE_URL}/request-demo`));

    for (const forbidden of [...NOINDEX_ROUTES, "/app", "/api"]) {
      assert.equal(
        urls.some((u) => u.includes(forbidden)),
        false,
        `Sitemap must not contain ${forbidden}`,
      );
    }
  });

  it("configures robots.txt to disallow /app, /login, /signup, /api and point to sitemap.xml", () => {
    const config = robots();
    assert.equal(config.sitemap, `${SITE_URL}/sitemap.xml`);
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    assert.ok(rules.length >= 1);
    const disallow = rules[0]?.disallow;
    assert.ok(Array.isArray(disallow));
    for (const blocked of ["/app", "/login", "/signup", "/api"]) {
      assert.ok(disallow.includes(blocked), `robots.txt must disallow ${blocked}`);
    }
  });

  it("sets explicit noindex/nofollow metadata on /login and /signup", () => {
    assert.deepEqual(loginMetadata.robots, { index: false, follow: false });
    assert.deepEqual(signupMetadata.robots, { index: false, follow: false });
  });
});

describe("M1 Public Website — /api/inquiries Validation & Spam Protection", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("rejects missing consent and invalid fields", () => {
    const res = validateInquiryPayload({
      kind: "demo",
      name: "A",
      email: "not-an-email",
      organization: "",
      message: "short",
      consent: false,
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.ok(res.errors.name);
      assert.ok(res.errors.email);
      assert.ok(res.errors.organization);
      assert.ok(res.errors.message);
      assert.ok(res.errors.consent);
    }
  });

  it("flags honeypot submissions as spam without failing", async () => {
    const req = new Request("https://gamepathpro.com/api/inquiries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.10",
      },
      body: JSON.stringify({
        kind: "contact",
        name: "Bot",
        email: "bot@example.com",
        message: "Buy cheap clicks now!",
        consent: true,
        website: "https://spam.example",
      }),
    });
    const res = await postInquiry(req);
    assert.equal(res.status, 202);
    const body = (await res.json()) as { ok: boolean; inquiryId: string };
    assert.equal(body.ok, true);
    assert.match(body.inquiryId, /^GP-MSG-/);
  });

  it("accepts a valid demo inquiry (local fallback when RESEND_API_KEY unset) and enforces rate limiting after 5 requests", async () => {
    const prevKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    try {
    const payload = {
      kind: "demo",
      name: "Jordan Taylor",
      email: "jtaylor@northvalley.example",
      organization: "North Valley High",
      role: "Coach",
      teamCount: "3 teams",
      message: "Interested in evaluating the local volleyball engine and M2 pilot.",
      consent: true,
      website: "",
    };

    for (let i = 0; i < 5; i++) {
      const req = new Request("https://gamepathpro.com/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.42",
        },
        body: JSON.stringify(payload),
      });
      const res = await postInquiry(req);
      assert.equal(res.status, 200);
      const body = (await res.json()) as { ok: boolean; id: string; inquiryId: string; delivered: boolean; message: string };
      assert.equal(body.ok, true);
      assert.equal(body.delivered, false);
      assert.equal(body.id, body.inquiryId);
      assert.match(body.id, /^GP-DEMO-/);
    }

    // 6th request within 10 minutes should be rate-limited
    const blockedReq = new Request("https://gamepathpro.com/api/inquiries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.42",
      },
      body: JSON.stringify(payload),
    });
    const blockedRes = await postInquiry(blockedReq);
    assert.equal(blockedRes.status, 429);
    assert.ok(blockedRes.headers.get("Retry-After"));
    } finally {
      if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    }
  });

  it("escapes HTML and builds accurate Resend subject/body", () => {
    assert.equal(escapeHtml(`<script>"&'</script>`), "&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;");
    const built = buildInquiryEmail({
      inquiryId: "GP-DEMO-123456",
      data: {
        kind: "demo",
        name: "Alex <Coach>",
        email: "alex@northvalley.example",
        organization: "North Valley & Co",
        role: "Coach",
        teamCount: "3 teams",
        message: "We want to see <rotations> & stats.",
      },
    });
    assert.equal(built.subject, "[GamePath Demo Request] — North Valley & Co");
    assert.ok(built.html.includes("&lt;rotations&gt; &amp; stats."));
    assert.ok(!built.html.includes("<rotations>"));
    assert.ok(built.text.includes("Reference ID: GP-DEMO-123456"));
  });

  it("delivers via Resend on 2xx and returns HTTP 200 with delivered: true", async () => {
    const prevKey = process.env.RESEND_API_KEY;
    const prevTo = process.env.INQUIRY_TO_EMAIL;
    const prevFrom = process.env.INQUIRY_FROM_EMAIL;
    const prevReplyTo = process.env.INQUIRY_REPLY_TO_EMAIL;
    const origFetch = globalThis.fetch;

    process.env.RESEND_API_KEY = "re_test_mock_key";
    delete process.env.INQUIRY_TO_EMAIL;
    delete process.env.INQUIRY_FROM_EMAIL;
    delete process.env.INQUIRY_REPLY_TO_EMAIL;

    let capturedUrl = "";
    let capturedBody: Record<string, unknown> = {};
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      capturedUrl = String(input);
      capturedBody = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
    }) as typeof fetch;

    try {
      const req = new Request("https://gamepathpro.com/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.99",
        },
        body: JSON.stringify({
          kind: "demo",
          name: "Taylor Reed",
          email: "treed@school.example",
          organization: "Westside High",
          role: "Athletic Director",
          teamCount: "4 teams",
          message: "Looking to pilot GamePath this fall season.",
          consent: true,
          website: "",
        }),
      });
      const res = await postInquiry(req);
      assert.equal(res.status, 200);
      const body = (await res.json()) as { ok: boolean; id: string; delivered: boolean; message: string };
      assert.equal(body.ok, true);
      assert.equal(body.delivered, true);
      assert.ok(!/no external email was sent/i.test(body.message));
      assert.equal(capturedUrl, "https://api.resend.com/emails");
      assert.deepEqual(capturedBody.to, ["nathan@dbx.dev"]);
      assert.equal(capturedBody.from, "GamePath <inquiries@mailclubstudio.com>");
      assert.equal(capturedBody.reply_to, "gamepathpro@dbx.dev");
      assert.ok(String(capturedBody.text).includes("treed@school.example"));
      assert.ok(String(capturedBody.html).includes("treed@school.example"));
      assert.equal(capturedBody.subject, "[GamePath Demo Request] — Westside High");
    } finally {
      globalThis.fetch = origFetch;
      if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
      else delete process.env.RESEND_API_KEY;
      if (prevTo !== undefined) process.env.INQUIRY_TO_EMAIL = prevTo;
      if (prevFrom !== undefined) process.env.INQUIRY_FROM_EMAIL = prevFrom;
      if (prevReplyTo !== undefined) process.env.INQUIRY_REPLY_TO_EMAIL = prevReplyTo;
    }
  });

  it("returns HTTP 502 when Resend returns a 5xx error", async () => {
    const prevKey = process.env.RESEND_API_KEY;
    const origFetch = globalThis.fetch;
    process.env.RESEND_API_KEY = "re_test_mock_key";
    globalThis.fetch = (async () => new Response("upstream error", { status: 500 })) as typeof fetch;

    try {
      const req = new Request("https://gamepathpro.com/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.100",
        },
        body: JSON.stringify({
          kind: "contact",
          name: "Sam Rivera",
          email: "sam@club.example",
          message: "Question about offline local setup.",
          consent: true,
          website: "",
        }),
      });
      const res = await postInquiry(req);
      assert.equal(res.status, 502);
      const body = (await res.json()) as { ok: boolean; error: string };
      assert.equal(body.ok, false);
      assert.ok(body.error.length > 0);
    } finally {
      globalThis.fetch = origFetch;
      if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
      else delete process.env.RESEND_API_KEY;
    }
  });

  it("returns configured: false from sendInquiryEmail when RESEND_API_KEY is unset", async () => {
    const prevKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    try {
      const r = await sendInquiryEmail({
        inquiryId: "GP-MSG-000001",
        data: {
          kind: "contact",
          name: "Casey",
          email: "casey@example.com",
          organization: "",
          role: "Coach",
          teamCount: "",
          message: "Testing local fallback mode.",
        },
      });
      assert.deepEqual(r, { configured: false, delivered: false });
    } finally {
      if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    }
  });
});

describe("M1 Public Website — Content Guardrails", () => {
  it("contains zero forbidden unverified claims or automatic legal-compliance claims", () => {
    const forbiddenPatterns = [
      /proven superiority/i,
      /guaranteed predictive accuracy/i,
      /fully automated video/i,
      /FERPA certified/i,
      /COPPA certified/i,
    ];

    const files = collectSourceFiles(SRC_DIR);
    assert.ok(files.length > 15);
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      for (const re of forbiddenPatterns) {
        assert.equal(
          re.test(content),
          false,
          `Forbidden claim ${re} found in ${path.relative(SRC_DIR, file)}`,
        );
      }
    }
  });
});
