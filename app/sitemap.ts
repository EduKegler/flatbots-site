import type { MetadataRoute } from "next";
import { ORIGIN, PUBLISHED } from "@/lib/site";

export const dynamic = "force-static";

/** The published languages' pages, each naming the others. The privacy policy stays out of search. */
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(PUBLISHED.map((each) => [each.hreflang, `${ORIGIN}${each.path}`])),
    "x-default": `${ORIGIN}/`,
  };
  return PUBLISHED.map((each) => ({ alternates: { languages }, url: `${ORIGIN}${each.path}` }));
}
