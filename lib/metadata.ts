import type { Metadata } from "next";
import { listing, locale, ORIGIN, PLAY_PAGE, policy, PUBLISHED } from "@/lib/site";
import { COMPANY, ui } from "@/lib/ui";

/** A page's own address and the same page in every published language, English for the rest. */
function alternates(slug: string, page: "path" | "privacy") {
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
  const { name, short } = listing(slug);
  const title = `${name} | ${ui(slug).titleSuffix}`;
  return {
    alternates: alternates(slug, "path"),
    description: short,
    metadataBase: new URL(ORIGIN),
    openGraph: {
      alternateLocale: PUBLISHED.filter((each) => each !== here).map((each) => each.ogLocale),
      description: short,
      images: [{ alt: name, height: 630, url: "/media/og.jpg", width: 1200 }],
      locale: here.ogLocale,
      siteName: "Flatbots",
      title,
      type: "website",
      url: here.path,
    },
    title,
    twitter: { card: "summary_large_image", description: short, images: ["/media/og.jpg"], title },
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
