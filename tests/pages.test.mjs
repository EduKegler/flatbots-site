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

test("every privacy policy the game opens is served, and stays out of search", () => {
  assert.ok(privacyUrls.length >= 2, "content/privacy-urls.json lists the game's privacy addresses");
  for (const url of privacyUrls) {
    assert.ok(existsSync(path.join(OUT, url, "index.html")), `${url} is missing from the site`);
    assert.match(robotsMeta(html(url)), /noindex/, `${url} lost its noindex`);
  }
});

test("each published language has a page search engines may index, in its language", () => {
  for (const each of published) {
    const page = html(each.path);
    assert.doesNotMatch(robotsMeta(page), /noindex/, `${each.path} is kept out of search`);
    assert.equal(/<html[^>]*\slang="([^"]+)"/.exec(page)?.[1], each.htmlLang, `${each.path}'s html lang`);
    const canonical = tags(page, "link").find((tag) => attribute(tag, "rel") === "canonical");
    assert.equal(canonical && attribute(canonical, "href"), `${config.origin}${each.path}`, `${each.path}'s canonical`);
  }
});

test("the languages name each other both ways, with English as the default", () => {
  const expected = {
    ...Object.fromEntries(published.map((each) => [each.hreflang, `${config.origin}${each.path}`])),
    "x-default": `${config.origin}/`,
  };
  for (const each of published) {
    assert.deepEqual(alternates(html(each.path)), expected, `${each.path}'s hreflang links`);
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
    }
  }
});

test("a page loads nothing from another site and nothing of the game or the video until a tap", () => {
  for (const each of published) {
    const page = html(each.path);
    const sources = [
      ...tags(page, "script").map((tag) => attribute(tag, "src")),
      ...tags(page, "link").filter((tag) => attribute(tag, "rel") !== "alternate" && attribute(tag, "rel") !== "canonical").map((tag) => attribute(tag, "href")),
      ...tags(page, "img").map((tag) => attribute(tag, "src")),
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
  assert.deepEqual(locations, published.map((each) => `${config.origin}${each.path}`));
  const robots = readFileSync(path.join(OUT, "robots.txt"), "utf8");
  assert.doesNotMatch(robots, /Disallow:\s*\S/);
  assert.match(robots, new RegExp(`Sitemap: ${config.origin}/sitemap.xml`));
});

test("the web demo is in the build and stays out of search", () => {
  assert.ok(existsSync(path.join(OUT, "play", "index.html")), "no /play/: run npm run web-demo in the game, then npm run sync");
  assert.match(robotsMeta(html("/play/")), /noindex/, "/play/ may be indexed");
});

test("each published page answers its other addresses with a permanent redirect", () => {
  const rules = readFileSync(path.join(OUT, "_redirects"), "utf8").trim().split("\n");
  for (const each of published) {
    const bare = each.path.replace(/\/$/, "");
    const variants = each.path === "/" ? ["/index.html"] : [bare, `${bare}.html`, `${each.path}index.html`];
    for (const variant of variants) assert.ok(rules.includes(`${variant} ${each.path} 301`), `${variant} is not sent to ${each.path}`);
  }
});

test("the page asks for the art behind its title before the stylesheet does, at the address the stylesheet uses", () => {
  const css = readdirSync(path.join(OUT, "_next", "static", "chunks"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(path.join(OUT, "_next", "static", "chunks", file), "utf8"))
    .join("");
  const art = /\.hero__art\{[^}]*url\(([^)]+)\)/.exec(css)?.[1]?.replaceAll(/["']/g, "");
  assert.ok(art, "no art in .hero__art");
  for (const each of published) {
    const preloads = tags(html(each.path), "link").filter((tag) => attribute(tag, "rel") === "preload" && attribute(tag, "as") === "image");
    assert.ok(preloads.some((tag) => attribute(tag, "href") === art), `${each.path} does not preload ${art}`);
  }
});

test("Cloudflare keeps the files whose name carries a hash in the browser for good", () => {
  const headers = readFileSync(path.join(OUT, "_headers"), "utf8");
  for (const folder of ["/_next/static/*", "/play/assets/*"]) {
    assert.match(headers, new RegExp(`^${folder.replaceAll("*", "\\*")}\\n\\s+Cache-Control: public, max-age=31536000, immutable`, "m"), folder);
  }
});

// GitHub Pages served the site until 2026-12-14 and is the way back while Cloudflare settles in.
test("GitHub Pages keeps the custom domain and serves _next/ as it is", () => {
  assert.equal(readFileSync(path.join(OUT, "CNAME"), "utf8").trim(), new URL(config.origin).host);
  // Without .nojekyll a branch deploy runs Jekyll, which drops every folder starting with _, the pages' CSS and JS.
  assert.ok(existsSync(path.join(OUT, ".nojekyll")), "no .nojekyll in out/");
});
