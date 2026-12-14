import type { MetadataRoute } from "next";
import { ORIGIN } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Every page may be crawled, the privacy policy included: it stays out of search through its own noindex, which a
 * crawler can only read if it may fetch the page.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { allow: "/", userAgent: "*" }, sitemap: `${ORIGIN}/sitemap.xml` };
}
