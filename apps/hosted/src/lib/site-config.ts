import type { Metadata } from "next";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base = raw && raw.length > 0 ? raw : "https://gamepathpro.com";
  return base.replace(/\/+$/, "");
}

export const SITE_URL = getSiteUrl();
export const SITE_NAME = "GamePath";

export interface PublicRouteEntry {
  path: string;
  label: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}

export const PUBLIC_INDEXABLE_ROUTES: readonly PublicRouteEntry[] = [
  { path: "/", label: "Home", changeFrequency: "weekly", priority: 1.0 },
  { path: "/product", label: "Product", changeFrequency: "weekly", priority: 0.9 },
  { path: "/sports/volleyball", label: "Volleyball", changeFrequency: "weekly", priority: 0.9 },
  { path: "/how-it-works", label: "How It Works", changeFrequency: "monthly", priority: 0.8 },
  { path: "/privacy-security", label: "Privacy & Security", changeFrequency: "monthly", priority: 0.85 },
  { path: "/for-coaches", label: "For Coaches", changeFrequency: "monthly", priority: 0.8 },
  { path: "/for-schools", label: "For Schools", changeFrequency: "monthly", priority: 0.8 },
  { path: "/for-athletes", label: "For Athletes", changeFrequency: "monthly", priority: 0.75 },
  { path: "/contact", label: "Contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/request-demo", label: "Request Demo", changeFrequency: "monthly", priority: 0.85 },
  { path: "/legal/privacy", label: "Privacy Policy (Draft)", changeFrequency: "monthly", priority: 0.4 },
  { path: "/legal/terms", label: "Terms of Service (Draft)", changeFrequency: "monthly", priority: 0.4 },
] as const;

export const NOINDEX_ROUTES = ["/login", "/signup"] as const;

export const ALL_PUBLIC_SITE_ROUTES = [
  ...PUBLIC_INDEXABLE_ROUTES.map((r) => r.path),
  ...NOINDEX_ROUTES,
] as const;

export const DISALLOWED_ROBOTS_PATHS = [
  "/app",
  "/login",
  "/signup",
  "/api",
] as const;

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const siteUrl = getSiteUrl();
  const canonicalPath = input.path === "/" ? "" : input.path;
  const canonical = `${siteUrl}${canonicalPath}`;

  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonical,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
    },
    ...(input.noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
          },
        }),
  };
}
