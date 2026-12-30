// What the built site (out/, from npm run build) must hold. Run after the build: npm test.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { OUT } from "./serve.mjs";

const root = path.resolve(import.meta.dirname, "..");
const config = JSON.parse(readFileSync(path.join(root, "site.config.json"), "utf8"));
const published = config.locales.filter((each) => config.published.includes(each.slug));
const unpublished = config.locales.filter((each) => !config.published.includes(each.slug));
const privacyUrls = JSON.parse(readFileSync(path.join(root, "content", "privacy-urls.json"), "utf8"));

const html = (urlPath) => readFileSync(path.join(OUT, urlPath, "index.html"), "utf8");
const robotsMeta = (page) => /<meta name="robots" content="([^"]*)"/.exec(page)?.[1] ?? "";
const attribute = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag)?.[1];
const tags = (page, name) => page.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? [];

/** hreflang to absolute address, from a page's head. */
function alternates(page) {
  return Object.fromEntries(
    tags(page, "link")
      .filter((tag) => attribute(tag, "rel") === "alternate" && attribute(tag, "hrefLang"))
      .map((tag) => [attribute(tag, "hrefLang"), attribute(tag, "href")]),
  );
}

test("every privacy policy the game opens is served", () => {
  assert.ok(privacyUrls.length >= 2, "content/privacy-urls.json lists the game's privacy addresses");
  for (const url of privacyUrls) {
    assert.ok(existsSync(path.join(OUT, url, "index.html")), `${url} is missing from the site`);
  }
});

test("the language a reader chose stays from a page to its privacy policy and back, and both give the same address", () => {
  const links = (page) => tags(page, "a").map((tag) => attribute(tag, "href"));
  const addresses = new Set();
  for (const each of published) {
    const page = html(each.path);
    const policy = html(each.privacy);
    assert.ok(links(page).includes(each.privacy), `${each.path} does not lead to its own policy`);
    assert.equal(/<html[^>]*\slang="([^"]+)"/.exec(policy)?.[1], each.htmlLang, `${each.privacy}'s html lang`);
    assert.ok(links(policy).includes(each.path), `${each.privacy} does not lead back to its own page`);
    for (const other of published.filter((one) => one !== each)) {
      assert.ok(links(policy).includes(other.privacy), `${each.privacy} does not offer ${other.slug}`);
    }
    const mail = (text) => new Set(text.match(/[\w.]+@kegler\.dev/g));
    assert.deepEqual(mail(policy), mail(page), `${each.privacy} gives another address than ${each.path}`);
    // The policy's own sentence, not only the footer under it.
    assert.match(policy.split("<footer")[0], /<a href="mailto:/, `${each.privacy} never says where to write`);
    for (const one of mail(page)) addresses.add(one);
  }
  assert.equal(addresses.size, 1, [...addresses].join(", "));
});

test("the support page the App Store leads to says where to write, in each language", () => {
  for (const each of published) {
    const page = html(each.support);
    const text = page.split("<footer")[0];
    assert.match(text, /<a href="mailto:support@kegler\.dev"/, `${each.support} never says where to write`);
    assert.doesNotMatch(text, /\*\*/, `${each.support} shows its bold marks`);
    for (const other of published.filter((one) => one !== each)) {
      assert.ok(text.includes(`href="${other.support}"`), `${each.support} does not offer ${other.slug}`);
    }
  }
});

test("each published language has a page, a policy and a support page search engines may index, in its language", () => {
  for (const each of published) {
    for (const url of [each.path, each.privacy, each.support]) {
      const page = html(url);
      assert.doesNotMatch(robotsMeta(page), /noindex/, `${url} is kept out of search`);
      assert.equal(/<html[^>]*\slang="([^"]+)"/.exec(page)?.[1], each.htmlLang, `${url}'s html lang`);
      const canonical = tags(page, "link").find((tag) => attribute(tag, "rel") === "canonical");
      assert.equal(canonical && attribute(canonical, "href"), `${config.origin}${url}`, `${url}'s canonical`);
      const description = tags(page, "meta").find((tag) => attribute(tag, "name") === "description");
      assert.ok(description && attribute(description, "content"), `${url} has no description`);
    }
  }
});

test("the languages name each other both ways, with English as the default", () => {
  for (const [kind, english] of [["path", "/"], ["privacy", "/privacy/"], ["support", "/support/"]]) {
    const expected = {
      ...Object.fromEntries(published.map((each) => [each.hreflang, `${config.origin}${each[kind]}`])),
      "x-default": `${config.origin}${english}`,
    };
    for (const each of published) assert.deepEqual(alternates(html(each[kind])), expected, `${each[kind]}'s hreflang links`);
  }
});

test("a language the game on Google Play does not speak has no page yet", () => {
  for (const each of unpublished) {
    assert.ok(!existsSync(path.join(OUT, each.path, "index.html")), `${each.path} is published before the game speaks it`);
  }
});

test("the home page names the site, so Google can show Flatbots over its results instead of the domain", () => {
  const graph = (urlPath) => {
    const script = /<script type="application\/ld\+json">([^<]*)<\/script>/.exec(html(urlPath))?.[1];
    return JSON.parse(script ?? "{}")["@graph"] ?? [];
  };
  const site = graph("/").find((each) => each["@type"] === "WebSite");
  assert.deepEqual(site && { name: site.name, url: site.url }, { name: "Flatbots", url: `${config.origin}/` });
  for (const each of published) {
    assert.ok(graph(each.path).some((thing) => thing["@type"] === "MobileApplication"), `${each.path} lost the game's data`);
  }
});

/** Every JSON-LD script of a page, parsed, so one that is not valid JSON fails here. */
const linkedData = (page) => [...page.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((match) => JSON.parse(match[1]));
const things = (page) => linkedData(page).flatMap((data) => data["@graph"] ?? [data]);
const meta = (page, key, value) => {
  const tag = tags(page, "meta").find((each) => attribute(each, key) === value);
  return tag && attribute(tag, "content")?.replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
};
/** An address of the site, in the build. */
const assertBuilt = (address) => {
  assert.ok(address.startsWith(`${config.origin}/`), `${address} is not an absolute address of the site`);
  assert.ok(existsSync(path.join(OUT, new URL(address).pathname)), `${address} is not in the build`);
};

test("each home page describes its trailer, in its own words and with files the build has", () => {
  for (const each of published) {
    const page = html(each.path);
    const videos = things(page).filter((thing) => thing["@type"] === "VideoObject");
    assert.equal(videos.length, 1, `${each.path} has no video data: does lib/metadata.ts date its trailer?`);
    const [video] = videos;
    const game = things(page).find((thing) => thing["@type"] === "MobileApplication");
    assert.equal(video.name, game.alternateName, each.path);
    assert.equal(video.description, game.description, each.path);
    assert.equal(video.inLanguage, game.inLanguage, each.path);
    const [tag] = tags(page, "video");
    assert.equal(video.contentUrl, `${config.origin}${attribute(tag, "src")}`, each.path);
    assert.equal(video.thumbnailUrl, `${config.origin}${attribute(tag, "poster")}`, each.path);
    assertBuilt(video.contentUrl);
    assertBuilt(video.thumbnailUrl);
    assert.match(video.duration, /^PT[1-9]\d*S$/, each.path);
    assert.match(video.uploadDate, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-03:00$/, each.path);
    assert.ok(new Date(video.uploadDate) < new Date(), `${each.path}'s trailer is dated in the future`);
  }
});

test("the page about games like Nodebuster is marked as an article under the home, saying only what it shows", () => {
  const url = "/games-like-nodebuster-android/";
  const page = html(url);
  const heading = /<h1\b[^>]*>([^<]*)<\/h1>/.exec(page)?.[1];
  const [crumbs, article] = things(page);
  assert.deepEqual([crumbs["@type"], article["@type"]], ["BreadcrumbList", "Article"]);
  assert.deepEqual(crumbs.itemListElement, [
    { "@type": "ListItem", position: 1, name: "Flatbots", item: `${config.origin}/` },
    { "@type": "ListItem", position: 2, name: heading, item: `${config.origin}${url}` },
  ]);
  assert.equal(article.headline, heading);
  assert.equal(article.description, meta(page, "name", "description"));
  assert.equal(article.image, meta(page, "property", "og:image"));
  assertBuilt(article.image);
  assert.equal(article.inLanguage, "en");
  assert.equal(article.mainEntityOfPage, `${config.origin}${url}`);
  const company = things(html("/")).find((thing) => thing["@type"] === "MobileApplication").author;
  assert.deepEqual(article.author, company);
  assert.deepEqual(article.publisher, company);
  const text = page.replace(/<script\b[\s\S]*?<\/script>/g, "").replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ");
  assert.ok(text.includes(company.name), "the page never names its author");
  const checked = new Date(article.dateModified).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
  assert.ok(text.includes(`checked on ${checked}`), `the text does not say it was checked on ${checked}`);
  assert.equal(article.datePublished, undefined);
});

test("each page says Flatbots and Android in words a reader sees, not only in its title and the logo's alt", () => {
  for (const each of published) {
    const body = html(each.path).split(/<body\b/)[1] ?? "";
    const words = body.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");
    for (const word of ["Flatbots", "Android"]) {
      assert.match(words, new RegExp(`\\b${word}\\b`), `${each.path} never says ${word} in its text`);
    }
  }
});

test("every Google Play link names the site and the page's language as its source", () => {
  for (const each of published) {
    const links = tags(html(each.path), "a")
      .map((tag) => attribute(tag, "href")?.replaceAll("&amp;", "&"))
      .filter((href) => href?.startsWith("https://play.google.com/"));
    assert.ok(links.length >= 2, `${each.path} has the badge at the top and at the end`);
    for (const link of links) {
      const url = new URL(/** @type {string} */ (link));
      assert.equal(url.searchParams.get("id"), config.playId);
      assert.equal(url.searchParams.get("utm_source"), "site");
      assert.equal(url.searchParams.get("utm_campaign"), each.slug);
      // What the installed app reads (the game's src/platform/install-source.ts).
      assert.equal(url.searchParams.get("referrer"), `utm_source=site&utm_campaign=${each.slug}`);
    }
  }
});

test("a tab open on the site or on the demo has the game's icon", () => {
  // The demo's page names no icon, so the browser asks for /favicon.ico, which answered 404 until 2026-12-19.
  assert.ok(existsSync(path.join(OUT, "favicon.ico")), "no /favicon.ico");
  for (const url of published.flatMap((each) => [each.path, each.privacy, each.support])) {
    assert.ok(tags(html(url), "link").some((tag) => attribute(tag, "rel") === "icon"), `${url} names no icon`);
  }
});

test("a page loads nothing from another site and nothing of the game or the video until a tap", () => {
  for (const each of published) {
    const page = html(each.path);
    const sources = [
      ...tags(page, "script").map((tag) => attribute(tag, "src")),
      ...tags(page, "link").filter((tag) => attribute(tag, "rel") !== "alternate" && attribute(tag, "rel") !== "canonical").map((tag) => attribute(tag, "href")),
      ...tags(page, "img").map((tag) => attribute(tag, "src")),
      ...tags(page, "source").flatMap((tag) => (attribute(tag, "srcSet") ?? "").split(",").map((one) => one.trim())),
      ...tags(page, "video").flatMap((tag) => [attribute(tag, "poster")]),
    ].filter(Boolean);
    for (const source of sources) {
      assert.ok(source.startsWith("/") && !source.startsWith("//"), `${each.path} loads ${source} from elsewhere`);
      assert.ok(!source.startsWith("/play/"), `${each.path} loads the game: ${source}`);
    }
    for (const video of tags(page, "video")) assert.equal(attribute(video, "preload"), "none", `${each.path}'s video preloads`);
  }
});

test("the sitemap lists the published pages and robots.txt lets crawlers read everything", () => {
  const sitemap = readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const pages = [...published.map((each) => each.path), ...published.map((each) => each.privacy), ...published.map((each) => each.support), ...config.englishOnly];
  assert.deepEqual(locations, pages.map((each) => `${config.origin}${each}`));
  const today = new Date().toISOString().slice(0, 10);
  for (const [, url] of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const dates = [...url.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((match) => match[1]);
    assert.equal(dates.length, 1, url);
    const [date] = dates;
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/, url);
    // A day that does not exist, such as February 30, comes back as another.
    assert.equal(new Date(date).toISOString().slice(0, 10), date, url);
    assert.ok(date <= today, `${date} is in the future: ${url}`);
  }
  const robots = readFileSync(path.join(OUT, "robots.txt"), "utf8");
  assert.doesNotMatch(robots, /Disallow:\s*\S/);
  assert.match(robots, new RegExp(`Sitemap: ${config.origin}/sitemap.xml`));
});

const NODEBUSTER = "/games-like-nodebuster-android/";

/** The page's own part, one line per heading, paragraph or table row, as the approved text is written. */
function written(page) {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(page)?.[1] ?? "";
  return main
    .replace(/<div class="calls">[\s\S]*?<\/div>/g, "")
    .replace(/<h([12])[^>]*>/g, (_, level) => `\n${"#".repeat(Number(level))} `)
    .replace(/<\/t[hd]><t[hd][^>]*>/g, " | ")
    .replace(/<tr>/g, "\n| ")
    .replace(/<\/tr>/g, " |")
    .replace(/<p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replaceAll("&#x27;", "'")
    .split("\n")
    .filter((line) => line.trim());
}

test("the page about games like Nodebuster says what Eduardo approved, word for word", () => {
  const approved = readFileSync(path.join(import.meta.dirname, "nodebuster.md"), "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("|---"));
  assert.deepEqual(written(html(NODEBUSTER)), approved);
});

test("the page about games like Nodebuster has its own head and is in English only", () => {
  const page = html(NODEBUSTER);
  assert.equal(/<title>([^<]*)</.exec(page)?.[1], "Games like Nodebuster on Android | Flatbots");
  assert.doesNotMatch(robotsMeta(page), /noindex/);
  const canonical = tags(page, "link").find((tag) => attribute(tag, "rel") === "canonical");
  assert.equal(canonical && attribute(canonical, "href"), `${config.origin}${NODEBUSTER}`);
  assert.deepEqual(alternates(page), {});
});

test("the page about games like Nodebuster has a campaign of its own on Google Play, and tags no other game's link", () => {
  const links = tags(html(NODEBUSTER), "a").map((tag) => attribute(tag, "href")?.replaceAll("&amp;", "&") ?? "");
  const store = links.filter((href) => href.startsWith("https://play.google.com/")).map((href) => new URL(href).searchParams);
  const ours = store.filter((query) => query.get("id") === config.playId);
  assert.equal(ours.length, 1);
  assert.equal(ours[0].get("utm_source"), "site");
  assert.equal(ours[0].get("utm_campaign"), "nodebuster");
  assert.equal(ours[0].get("referrer"), "utm_source=site&utm_campaign=nodebuster");
  const others = store.filter((query) => !ours.includes(query));
  assert.deepEqual(others.map((query) => query.toString()), [
    "id=com.EagleEyeGames.KeeponMining",
    "id=com.funtaptic.spacerockbreaker",
    "id=com.thiswaygames.treeincremental",
    "id=com.Atopia.studio.Grow",
    "id=com.tornupgaming.orebuster",
  ]);
  assert.ok(links.includes("/play/"), "no link to the demo");
});

test("only the English home leads to the page about games like Nodebuster", () => {
  const pages = published.flatMap((each) => [each.path, each.privacy, each.support]);
  const leading = pages.filter((url) => tags(html(url), "a").some((tag) => attribute(tag, "href") === NODEBUSTER));
  assert.deepEqual(leading, ["/"]);
});

test("the English home and the page about games like Nodebuster link each other in their text", () => {
  /** The anchors of a part of a page, as written, and its words with no tags. */
  const read = (part) => ({
    anchors: [...part.matchAll(/<a\b[^>]*>[^<]*<\/a>/g)].map((match) => match[0]),
    words: part.replace(/<[^>]+>/g, ""),
  });
  const answers = (urlPath) => /<section class="questions">([\s\S]*?)<\/section>/.exec(html(urlPath))?.[1] ?? "";
  const home = read(answers("/"));
  assert.deepEqual(home.anchors, [`<a href="${NODEBUSTER}">six Android games like it</a>`]);
  assert.ok(home.words.includes("while the game is closed. If you like Nodebuster, see six Android games like it, Flatbots included."), "the sentence changed");
  for (const each of published.filter((other) => other.path !== "/")) {
    assert.deepEqual(read(answers(each.path)).anchors, [], each.path);
  }
  const flatbots = /<section>([\s\S]*?)<div class="calls">/.exec(html(NODEBUSTER))?.[1] ?? "";
  const guide = read(flatbots);
  assert.deepEqual(guide.anchors, ['<a href="/">the Flatbots home page</a>']);
  assert.ok(guide.words.includes("your progress carries over. Visit the Flatbots home page for the trailer and FAQ."), "the sentence changed");
});

test("the web demo is in the build and stays out of search", () => {
  assert.ok(existsSync(path.join(OUT, "play", "index.html")), "no /play/: run npm run web-demo in the game, then npm run sync");
  assert.match(robotsMeta(html("/play/")), /noindex/, "/play/ may be indexed");
});

test("each published page answers its other addresses with a permanent redirect", () => {
  const rules = readFileSync(path.join(OUT, "_redirects"), "utf8").trim().split("\n");
  for (const url of [...published.flatMap((each) => [each.path, each.privacy, each.support]), ...config.englishOnly]) {
    const bare = url.replace(/\/$/, "");
    const variants = url === "/" ? ["/index.html"] : [bare, `${bare}.html`, `${url}index.html`];
    for (const variant of variants) assert.ok(rules.includes(`${variant} ${url} 301`), `${variant} is not sent to ${url}`);
  }
});

test("the art behind the title is an image the page names, fetched first", () => {
  for (const each of published) {
    const page = html(each.path);
    const art = /<picture class="hero__art">(?:<source\b[^>]*>)*(<img\b[^>]*>)/.exec(page)?.[1];
    assert.ok(art, `${each.path} has no image in .hero__art`);
    assert.equal(attribute(art, "fetchPriority")?.toLowerCase(), "high", `${each.path}'s art is not fetched first`);
    assert.notEqual(attribute(art, "loading"), "lazy", `${each.path}'s art waits for the layout`);
  }
});

test("every picture size a page offers is in the build, so no screen gets a broken image", () => {
  for (const each of published) {
    for (const tag of ["img", "source"].flatMap((name) => tags(html(each.path), name))) {
      const candidates = (attribute(tag, "srcSet") ?? "").split(",").map((one) => one.trim().split(/\s+/)[0]).filter(Boolean);
      for (const url of [...(tag.startsWith("<img") ? [attribute(tag, "src")] : []), ...candidates]) {
        assert.ok(url && existsSync(path.join(OUT, decodeURI(url))), `${each.path} offers ${url}, which is not in the build`);
      }
    }
  }
});

test("Cloudflare keeps the files whose name carries a hash in the browser for good", () => {
  const headers = readFileSync(path.join(OUT, "_headers"), "utf8");
  for (const folder of ["/_next/static/*", "/play/assets/*"]) {
    assert.match(headers, new RegExp(`^${folder.replaceAll("*", "\\*")}\\n\\s+Cache-Control: public, max-age=31536000, immutable`, "m"), folder);
  }
});

test("a browser keeps the pictures and the video for a week", () => {
  assert.match(readFileSync(path.join(OUT, "_headers"), "utf8"), /^\/media\/\*\n\s+Cache-Control: public, max-age=604800, stale-while-revalidate=86400$/m);
});

test("every page is sent HTTPS only, unframeable, and with its own type", () => {
  const rules = /^\/\*\n((?:\s+.+\n?)+)/m.exec(readFileSync(path.join(OUT, "_headers"), "utf8"))?.[1] ?? "";
  for (const header of ["Strict-Transport-Security: max-age=", "X-Frame-Options: DENY", "Cross-Origin-Opener-Policy: same-origin", "X-Content-Type-Options: nosniff"]) {
    assert.ok(rules.includes(header), `/* lacks ${header}`);
  }
});

test("llms.txt is in the build, with the US price of the English home", () => {
  const price = /costs (\$\d+\.\d\d) in the US/;
  const said = price.exec(readFileSync(path.join(OUT, "llms.txt"), "utf8"))?.[1];
  assert.ok(said, "llms.txt names no US price");
  assert.equal(said, price.exec(html("/"))?.[1]);
});

// GitHub Pages served the site until 2026-12-14 and is the way back while Cloudflare settles in.
test("GitHub Pages keeps the custom domain and serves _next/ as it is", () => {
  assert.equal(readFileSync(path.join(OUT, "CNAME"), "utf8").trim(), new URL(config.origin).host);
  // Without .nojekyll a branch deploy runs Jekyll, which drops every folder starting with _, the pages' CSS and JS.
  assert.ok(existsSync(path.join(OUT, ".nojekyll")), "no .nojekyll in out/");
});
