import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { listing, locale, ORIGIN, PLAY_PAGE, policy, PUBLISHED, support } from "@/lib/site";
import { COMPANY, ui } from "@/lib/ui";

/** A page's own address and the same page in every published language, English for the rest. */
function alternates(slug: string, page: "path" | "privacy" | "support") {
  return {
    canonical: locale(slug)[page],
    languages: {
      ...Object.fromEntries(PUBLISHED.map((each) => [each.hreflang, each[page]])),
      "x-default": locale("en")[page],
    },
  };
}

/** The head of a language's page: title, description, canonical, every published language and the link preview. */
export function landingMetadata(slug: string): Metadata {
  const here = locale(slug);
  const { name } = listing(slug);
  const { description, title } = ui(slug);
  return {
    alternates: alternates(slug, "path"),
    description,
    metadataBase: new URL(ORIGIN),
    openGraph: {
      alternateLocale: PUBLISHED.filter((each) => each !== here).map((each) => each.ogLocale),
      description,
      images: [{ alt: name, height: 630, url: "/media/og.jpg", width: 1200 }],
      locale: here.ogLocale,
      siteName: "Flatbots",
      title,
      type: "website",
      url: here.path,
    },
    title,
    twitter: { card: "summary_large_image", description, images: ["/media/og.jpg"], title },
  };
}

/** The head of a language's privacy policy, in search results since 2026-12-19 (Eduardo: "a gente pode deixar indexar"). */
export function privacyMetadata(slug: string): Metadata {
  return {
    alternates: alternates(slug, "privacy"),
    description: ui(slug).privacyDescription,
    metadataBase: new URL(ORIGIN),
    title: policy(slug).title,
  };
}

/** The head of a language's support page, the one the App Store leads to. */
export function supportMetadata(slug: string): Metadata {
  const { description, title } = support(slug);
  return { alternates: alternates(slug, "support"), description, metadataBase: new URL(ORIGIN), title };
}

/**
 * The game as structured data, with no rating: the game has none of its own to show (no rich result is promised). The
 * home page also names the site, so Google can show "Flatbots" over its results rather than the domain.
 */
export function structuredData(slug: string): string {
  const here = locale(slug);
  const { name, short } = listing(slug);
  const site = { "@type": "WebSite", name: "Flatbots", url: `${ORIGIN}/` };
  const game = {
    "@type": "MobileApplication",
    alternateName: name,
    applicationCategory: "GameApplication",
    author: { "@type": "Organization", name: COMPANY },
    description: short,
    image: `${ORIGIN}/media/og.jpg`,
    inLanguage: here.htmlLang,
    installUrl: PLAY_PAGE,
    name: "Flatbots",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    operatingSystem: "Android",
    url: `${ORIGIN}${here.path}`,
  };
  return JSON.stringify({ "@context": "https://schema.org", "@graph": here.path === "/" ? [site, game] : [game] });
}

/**
 * When each language's trailer was first on the site: when the deploy that carried it finished, in Brazil's time.
 * Later cuts replaced the files at the same addresses (2026-12-14 for en and pt, 2026-12-17 for all), and the date stays.
 * A language with no date here gets no video data.
 */
const TRAILER_PUBLISHED: Record<string, string> = {
  de: "2026-12-15T17:48:31-03:00",
  en: "2026-12-14T10:03:15-03:00",
  es: "2026-12-15T17:48:31-03:00",
  fr: "2026-12-15T17:48:31-03:00",
  it: "2026-12-15T17:48:31-03:00",
  ja: "2026-12-15T17:48:31-03:00",
  ko: "2026-12-15T17:48:31-03:00",
  pl: "2026-12-15T17:48:31-03:00",
  pt: "2026-12-14T10:03:15-03:00",
  ru: "2026-12-15T17:48:31-03:00",
  "zh-hans": "2026-12-15T17:48:31-03:00",
};

/** A public MP4's length as ISO 8601, to the second, from the file's movie header (the mvhd box). */
function duration(file: string): string {
  const mp4 = readFileSync(path.join(process.cwd(), "public", file));
  const found = mp4.indexOf("mvhd");
  if (found < 0) throw new Error(`${file} has no movie header`);
  const header = found + 4;
  // Version 1 of the box has 64-bit times, which moves the two fields read here.
  const long = mp4[header] === 1;
  const perSecond = mp4.readUInt32BE(header + (long ? 20 : 12));
  const length = long ? Number(mp4.readBigUInt64BE(header + 24)) : mp4.readUInt32BE(header + 16);
  return `PT${Math.round(length / perSecond)}S`;
}

/** The trailer on a home page as structured data, under the same name and words as the game's. */
export function videoData(slug: string): string | undefined {
  const uploadDate = TRAILER_PUBLISHED[slug];
  if (!uploadDate) return undefined;
  const { name, short, video } = listing(slug);
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    contentUrl: `${ORIGIN}${video.src}`,
    description: short,
    duration: duration(video.src),
    inLanguage: locale(slug).htmlLang,
    name,
    thumbnailUrl: `${ORIGIN}${video.poster}`,
    uploadDate,
  });
}

/** An English guide as structured data: where it sits under the home, and the article, by who the footer names. */
export function guideData(page: { description: string; heading: string; image: string; modified: string; path: string }): string {
  const url = `${ORIGIN}${page.path}`;
  const company = { "@type": "Organization", name: COMPANY };
  const crumbs = [
    { name: "Flatbots", item: `${ORIGIN}/` },
    { name: page.heading, item: url },
  ];
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
      },
      {
        "@type": "Article",
        author: company,
        dateModified: page.modified,
        description: page.description,
        headline: page.heading,
        image: `${ORIGIN}${page.image}`,
        inLanguage: "en",
        mainEntityOfPage: url,
        publisher: company,
      },
    ],
  });
}
