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

  it("accepts a valid demo inquiry and enforces rate limiting after 5 requests", async () => {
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
      assert.equal(res.status, 201);
      const body = (await res.json()) as { ok: boolean; inquiryId: string };
      assert.equal(body.ok, true);
      assert.match(body.inquiryId, /^GP-DEMO-/);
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
