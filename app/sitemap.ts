import type { MetadataRoute } from "next";
import { ENGLISH_ONLY, locale, ORIGIN, PUBLISHED } from "@/lib/site";

export const dynamic = "force-static";

/** The published languages' pages and their privacy policies, each naming the same page in the others, and the pages in English only. */
export default function sitemap(): MetadataRoute.Sitemap {
  const translated = (["path", "privacy"] as const).flatMap((page) => {
    const languages = {
      ...Object.fromEntries(PUBLISHED.map((each) => [each.hreflang, `${ORIGIN}${each[page]}`])),
      "x-default": `${ORIGIN}${locale("en")[page]}`,
    };
    return PUBLISHED.map((each) => ({ alternates: { languages }, url: `${ORIGIN}${each[page]}` }));
  });
  return [...translated, ...ENGLISH_ONLY.map((page) => ({ url: `${ORIGIN}${page}` }))];
}
