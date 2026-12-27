import type { MetadataRoute } from "next";
import { getSiteUrl, PUBLIC_INDEXABLE_ROUTES } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastModified = new Date("2026-12-26T00:00:00Z");

  return PUBLIC_INDEXABLE_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path === "/" ? "" : route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
