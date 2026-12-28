import type { MetadataRoute } from "next";
import { ENGLISH_ONLY, locale, ORIGIN, PUBLISHED } from "@/lib/site";

export const dynamic = "force-static";

/**
 * The day what a visitor reads on each page last changed, by hand. When you change a page's text or links (a sync that
 * brings new store text or a new privacy policy too), set its date here. A refactor, a style or a deploy is no change.
 */
const CHANGED: Record<string, string> = {
  "/": "2026-12-27",
  "/pt/": "2026-12-27",
  "/es/": "2026-12-27",
  "/de/": "2026-12-27",
  "/fr/": "2026-12-27",
  "/it/": "2026-12-27",
  "/pl/": "2026-12-27",
  "/ru/": "2026-12-27",
  "/ko/": "2026-12-27",
  "/ja/": "2026-12-27",
  "/zh-hans/": "2026-12-27",
  "/privacy/": "2026-12-28",
  "/pt/privacy/": "2026-12-28",
  "/es/privacy/": "2026-12-28",
  "/de/privacy/": "2026-12-28",
  "/fr/privacy/": "2026-12-28",
  "/it/privacy/": "2026-12-28",
  "/pl/privacy/": "2026-12-28",
  "/ru/privacy/": "2026-12-28",
  "/ko/privacy/": "2026-12-28",
  "/ja/privacy/": "2026-12-28",
  "/zh-hans/privacy/": "2026-12-28",
  "/support/": "2026-12-28",
  "/pt/support/": "2026-12-28",
  "/es/support/": "2026-12-28",
  "/de/support/": "2026-12-28",
  "/fr/support/": "2026-12-28",
  "/it/support/": "2026-12-28",
  "/pl/support/": "2026-12-28",
  "/ru/support/": "2026-12-28",
  "/ko/support/": "2026-12-28",
  "/ja/support/": "2026-12-28",
  "/zh-hans/support/": "2026-12-28",
  "/games-like-nodebuster-android/": "2026-12-27",
};

/** A page's sitemap entry. A page with no date stops the build. */
function entry(page: string) {
  const lastModified = CHANGED[page];
  if (!lastModified) throw new Error(`app/sitemap.ts has no date for ${page}`);
  return { lastModified, url: `${ORIGIN}${page}` };
}

/** The published languages' pages, their privacy policies and support pages, each naming the same page in the others, and the pages in English only. */
export default function sitemap(): MetadataRoute.Sitemap {
  const translated = (["path", "privacy", "support"] as const).flatMap((page) => {
    const languages = {
      ...Object.fromEntries(PUBLISHED.map((each) => [each.hreflang, `${ORIGIN}${each[page]}`])),
      "x-default": `${ORIGIN}${locale("en")[page]}`,
    };
    return PUBLISHED.map((each) => ({ alternates: { languages }, ...entry(each[page]) }));
  });
  return [...translated, ...ENGLISH_ONLY.map(entry)];
}
