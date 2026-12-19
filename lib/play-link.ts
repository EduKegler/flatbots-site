/**
 * Writes on a link to Google Play which of the site's visitors it carries, twice: loose, which the Play Console's
 * reports read, and as the `referrer`, the one Google documents for the installed app, which tells the game's usage
 * data where a player came from (Eduardo, 2026-12-19).
 */
export function tagPlayLink(url: URL, campaign: string): void {
  const place = new URLSearchParams({ utm_source: "site", utm_campaign: campaign });
  for (const [name, value] of place) url.searchParams.set(name, value);
  url.searchParams.set("referrer", place.toString());
}
