import type { MetadataRoute } from "next";
import { ORIGIN } from "@/lib/site";

export const dynamic = "force-static";

/** Every page may be crawled; the web demo stays out of search through its own noindex, which a crawler has to read. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { allow: "/", userAgent: "*" }, sitemap: `${ORIGIN}/sitemap.xml` };
}
