import type { MetadataRoute } from "next";
import { environment } from "../lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = environment.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const lastModified = new Date();
  return ["en", "ar"].map((locale) => ({
    url: `${baseUrl}/${locale}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 1,
  }));
}
