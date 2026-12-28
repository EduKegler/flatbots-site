import config from "@/site.config.json";
import content from "@/content/listings.json";
import policies from "@/content/privacy.json";
import supports from "@/content/support.json";
import { tagPlayLink } from "@/lib/play-link";
import { AUTONYMS } from "@/lib/ui";

export type Locale = (typeof config.locales)[number];

export interface Block {
  heading?: string;
  paragraphs: string[];
  items: string[];
}

export interface Listing {
  name: string;
  short: string;
  blocks: Block[];
  shots: { alt: string; src: string; srcSet: string }[];
  video: { poster: string; src: string };
}

export const ORIGIN = config.origin;

/** The languages with a page on the site: those the game on Google Play speaks, in site.config.json's order. */
export const PUBLISHED: Locale[] = config.locales.filter((each) => config.published.includes(each.slug));

/** The pages that exist in English only, with no hreflang: the address is also the page's folder in app/(en)/. */
export const ENGLISH_ONLY: string[] = config.englishOnly;

export function locale(slug: string): Locale {
  const found = PUBLISHED.find((each) => each.slug === slug);
  if (!found) throw new Error(`No published language ${slug}`);
  return found;
}

export function listing(slug: string): Listing {
  const found = (content.listings as Record<string, Listing>)[slug];
  if (!found) throw new Error(`content/listings.json has no ${slug}: run npm run sync`);
  return found;
}

/** The privacy policy in a language: its section of the game's docs/design/privacy-policy.md, which npm run sync copies. */
export function policy(slug: string): { date: string; paragraphs: string[]; title: string } {
  const found = Object.entries(policies).find(([language]) => language === AUTONYMS[slug])?.[1];
  if (!found) throw new Error(`The privacy policy has no ${AUTONYMS[slug]}: run npm run sync`);
  return found;
}

/** The support page in a language, the site's own text in content/support.json: a bold opening is written as **bold**. */
export function support(slug: string): { description: string; paragraphs: string[]; title: string } {
  const found = Object.entries(supports).find(([language]) => language === slug)?.[1];
  if (!found) throw new Error(`content/support.json has no ${slug}`);
  return found;
}

/**
 * The game's Google Play page, in the page's language, with the site and the page's language as the source and
 * campaign the Play Console's acquisition reports show. components/PlayLink.tsx puts where the visitor came from in the
 * campaign's place when it knows it. A page with a campaign of its own names it instead of the language.
 */
export function playUrl(each: Locale, campaign = each.slug): string {
  const url = new URL("https://play.google.com/store/apps/details");
  url.searchParams.set("id", config.playId);
  url.searchParams.set("hl", each.playHl);
  tagPlayLink(url, campaign);
  return url.toString();
}

/** The Play page with no tracking, for the structured data. */
export const PLAY_PAGE = `https://play.google.com/store/apps/details?id=${config.playId}`;
