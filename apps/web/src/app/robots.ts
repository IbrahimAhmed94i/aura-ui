import type { MetadataRoute } from "next";
import { environment } from "../lib/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = environment.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
