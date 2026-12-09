import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default function Robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/login",
          "/dashboard/new",
          "/dashboard/edit/",
          "/research/new",
          "/research/*/edit",
        ],
      },
    ],
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
  };
}
