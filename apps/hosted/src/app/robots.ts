import type { MetadataRoute } from "next";
import { DISALLOWED_ROBOTS_PATHS, getSiteUrl } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [...DISALLOWED_ROBOTS_PATHS],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
