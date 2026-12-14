// Brings what the site shows from the game's repository (a sibling checkout, ../flatbots, or FLATBOTS_GAME), for the
// languages in site.config.json's "published":
//   - content/listings.json: each language's Play name, short and full description from docs/design/store-listing.md,
//     whose numbers tests/store-listing.test.ts checks against src/data, and the screenshots' captions as alt text;
//   - content/privacy-urls.json: every privacy policy address the game opens, which the site must keep serving;
//   - public/media/: the captioned screenshots as 540 x 960 webp and smaller, the store video made small, its poster,
//     the feature graphic as the hero (also smaller) and the link preview, the logo, and the official Play badges;
//   - public/_redirects: a 301 from each published page's other addresses (/pt, /pt.html, /pt/index.html) to it;
//   - public/play/: the web demo, built in the game's repository with `npm run web-demo` (not committed).
// Only the public text and pictures are copied, never the store document's notes.
//   node scripts/sync.mjs            write everything
//   node scripts/sync.mjs --check    exit 1 when content/ no longer matches the game (used by npm run check)
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const game = path.resolve(root, process.env.FLATBOTS_GAME ?? "../flatbots");
const check = process.argv.includes("--check");
const config = JSON.parse(readFileSync(path.join(root, "site.config.json"), "utf8"));
const published = config.locales.filter((each) => config.published.includes(each.slug));

const gameFile = (...parts) => readFileSync(path.join(game, ...parts), "utf8");
const gameJson = (...parts) => JSON.parse(gameFile(...parts));

/**
 * One language's section of store-listing.md: the name, the short description and the full one, split in blocks.
 * A block of several lines opens with its heading; lines that start with "• " are a list.
 */
function listing(markdown, store) {
  const sections = markdown.split(/^## /m);
  const section = sections.find((each) => {
    const codes = /^[^\n(]*\(([^)]*)\)/.exec(each)?.[1] ?? "";
    return codes.split(",").map((code) => code.trim()).includes(store);
  });
  if (!section) throw new Error(`store-listing.md has no section for ${store}`);
  const name = /^\*\*Nome:\*\*\s*(.+)$/m.exec(section)?.[1]?.trim();
  const short = /\*\*Descrição curta:\*\*\s*\n\s*\n(.+)\n/.exec(section)?.[1]?.trim();
  const full = /\*\*Descrição completa:\*\*\s*\n\s*\n```text\n([\s\S]*?)\n```/.exec(section)?.[1];
  if (!name || !short || !full) throw new Error(`store-listing.md's ${store} section lacks a name or a description`);
  const blocks = full.split(/\n\s*\n/).map((block) => {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const heading = lines.length > 1 ? lines.shift() : undefined;
    const items = lines.filter((line) => line.startsWith("• ")).map((line) => line.slice(2));
    const paragraphs = lines.filter((line) => !line.startsWith("• "));
    return { heading, paragraphs, items };
  });
  return { name, short, blocks };
}

/** The numbers the store captions name, counted from src/data as store-art.mjs counts them. */
function numbers() {
  return {
    maps: gameJson("src", "data", "recycler.json").milestone_levels.length,
    modules: gameJson("src", "data", "board.json").nodes.length,
  };
}

/** A caption as one line of plain text, for the screenshot's alt: "Crush hundreds of robots". */
function captionText(lines, counts) {
  return lines
    .join(" ")
    .replaceAll("*", "")
    .replace(/\{(\w+)\}/g, (_, key) => String(counts[key]))
    .replace(/\s+/g, " ")
    .trim();
}

/** The screenshots' widths below 540, for a 240-wide tile: on 1 pixel per point, and on 1.75 (PageSpeed's phone). */
const SHOT_WIDTHS = [270, 432];
const shotFile = (locale, shot, width) =>
  `/media/${locale.store}/${shot.file.replace(/\.\w+$/, width ? `-${width}.webp` : ".webp")}`;

function content() {
  const markdown = gameFile("docs", "design", "store-listing.md");
  const captions = gameJson("docs", "design", "art", "store", "scripts", "captions.json");
  const shots = gameJson("docs", "design", "art", "store", "scripts", "store-art.json").shots;
  const counts = numbers();
  const listings = {};
  for (const locale of published) {
    const caption = captions[locale.store];
    if (!caption) throw new Error(`captions.json has no ${locale.store}`);
    listings[locale.slug] = {
      ...listing(markdown, locale.store),
      shots: shots.map((shot) => ({
        alt: captionText(caption[shot.caption], counts),
        src: `/media/${locale.store}/${shot.file.replace(/\.\w+$/, ".webp")}`,
        srcSet: [...SHOT_WIDTHS.map((width) => `${shotFile(locale, shot, width)} ${width}w`), `${shotFile(locale, shot)} 540w`].join(", "),
      })),
      video: { poster: `/media/${locale.store}/poster.webp`, src: `/media/${locale.store}/trailer.mp4` },
    };
  }
  return { listings, numbers: counts };
}

/** Every privacy policy address the game opens, as paths on the site. */
function privacyUrls() {
  const folder = path.join(game, "src", "data", "lang");
  const urls = readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(readFileSync(path.join(folder, file), "utf8"))["options.privacy_policy_url"])
    .filter(Boolean)
    .map((url) => new URL(url))
    .filter((url) => url.origin === config.origin)
    .map((url) => url.pathname);
  return [...new Set(urls)].sort();
}

/**
 * Cloudflare answers /pt, /pt.html and /pt/index.html with a 307 to /pt/, which says the move is temporary; these rules
 * make it a 301 for the pages search engines index. Only exact addresses, so nothing else is caught.
 */
function redirects() {
  const lines = published.flatMap((each) => {
    if (each.path === "/") return ["/index.html / 301"];
    const bare = each.path.replace(/\/$/, "");
    return [`${bare} ${each.path} 301`, `${bare}.html ${each.path} 301`, `${each.path}index.html ${each.path} 301`];
  });
  return `${lines.join("\n")}\n`;
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const files = {
  "content/listings.json": json(content()),
  "content/privacy-urls.json": json(privacyUrls()),
  "public/_redirects": redirects(),
};

if (check) {
  const stale = Object.entries(files).filter(([file, text]) => {
    const target = path.join(root, file);
    return !existsSync(target) || readFileSync(target, "utf8") !== text;
  });
  if (stale.length > 0) {
    console.error(`Out of date with the game (${game}): ${stale.map(([file]) => file).join(", ")}. Run npm run sync.`);
    process.exit(1);
  }
  console.log("content/ and public/_redirects match the game and site.config.json.");
  process.exit(0);
}

for (const [file, text] of Object.entries(files)) {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text);
}

/** Runs a tool only when its output is missing or older than its source. */
function make(source, target, tool, args) {
  if (existsSync(target) && statSync(target).mtimeMs >= statSync(source).mtimeMs) return;
  mkdirSync(path.dirname(target), { recursive: true });
  execFileSync(tool, args, { stdio: ["ignore", "ignore", "inherit"] });
  console.log(`made ${path.relative(root, target)}`);
}

const media = path.join(root, "public", "media");
const store = path.join(game, "docs", "design", "art", "store");
const shots = gameJson("docs", "design", "art", "store", "scripts", "store-art.json").shots;
for (const locale of published) {
  const into = path.join(media, locale.store);
  for (const shot of shots) {
    const source = path.join(store, "screenshots", locale.store, shot.file);
    const target = path.join(into, shot.file.replace(/\.\w+$/, ".webp"));
    make(source, target, "cwebp", ["-quiet", "-q", "80", "-resize", "540", "960", source, "-o", target]);
    // Smaller ones, which the browser picks on screens of fewer pixels per point (the page's srcset).
    for (const width of SHOT_WIDTHS) {
      const smaller = path.join(root, "public", shotFile(locale, shot, width));
      make(source, smaller, "cwebp", ["-quiet", "-q", "80", "-resize", `${width}`, `${(width * 16) / 9}`, source, "-o", smaller]);
    }
  }
  const video = path.join(game, ".scratch", "store-video", `flatbots-preview-${locale.store}.mp4`);
  if (!existsSync(video)) throw new Error(`No store video for ${locale.store}: ${video}`);
  const trailer = path.join(into, "trailer.mp4");
  make(video, trailer, "ffmpeg", [
    ...["-loglevel", "error", "-y", "-i", video, "-vf", "scale=540:960", "-c:v", "libx264", "-crf", "28"],
    ...["-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", trailer],
  ]);
  const poster = path.join(into, "poster.webp");
  const frame = path.join(tmpdir(), `flatbots-poster-${locale.store}.png`);
  if (!existsSync(poster) || statSync(poster).mtimeMs < statSync(trailer).mtimeMs) {
    // The crowd under the press at 0.8 s, from the full-size video, without the caption band at the top (down to the
    // hazard stripe, 372 of 1920): the end card would repeat the logo above it, and the caption the screenshot beside it.
    // 432 wide at quality 70: 45 KB against 70 at 540 and 78, with no difference a phone shows (2026-12-14). A poster
    // has one address for every screen, and it loads with the page.
    const play = "crop=870:1548:105:372,scale=432:768";
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", "0.8", "-i", video, "-frames:v", "1", "-vf", play, frame]);
    make(frame, poster, "cwebp", ["-quiet", "-q", "70", frame, "-o", poster]);
    rmSync(frame);
  }
  const badge = path.join(media, "badges", `${locale.badge}.png`);
  if (!existsSync(badge)) {
    mkdirSync(path.dirname(badge), { recursive: true });
    const url = `https://play.google.com/intl/en_us/badges/static/images/badges/${locale.badge}_badge_web_generic.png`;
    execFileSync("curl", ["-sSf", "-o", badge, url]);
    console.log(`fetched ${path.relative(root, badge)}`);
  }
}

const feature = path.join(store, "play-feature-1024x500.png");
// The art behind the title, the page's largest paint on a phone: whole, and at the widths a phone needs (the page's srcset).
make(feature, path.join(media, "hero.webp"), "cwebp", ["-quiet", "-q", "78", feature, "-o", path.join(media, "hero.webp")]);
for (const width of [512, 768]) {
  const hero = path.join(media, `hero-${width}.webp`);
  make(feature, hero, "cwebp", ["-quiet", "-q", "78", "-resize", `${width}`, "0", feature, "-o", hero]);
}
const logo = path.join(game, "public", "art", "brand", "flatbots-logo.webp");
// The link preview: the feature graphic at the 1200 x 630 the networks crop to, with the logo on the left, its side darkened.
const og = path.join(media, "og.jpg");
if (existsSync(og) && statSync(og).mtimeMs < Math.max(statSync(feature).mtimeMs, statSync(logo).mtimeMs)) rmSync(og);
make(feature, og, "magick", [
  ...[feature, "-resize", "1200x630^", "-gravity", "center", "-extent", "1200x630"],
  ...["(", "-size", "630x1200", "gradient:#000000b0-#00000000", "-rotate", "-90", ")", "-gravity", "west", "-composite"],
  ...["(", logo, "-resize", "520x", ")", "-gravity", "northwest", "-geometry", "+44+40", "-composite"],
  ...["-quality", "84", og],
]);
const icon = path.join(store, "play-icon-512.png");
make(icon, path.join(root, "app", "icon.png"), "magick", [icon, "-resize", "192x192", path.join(root, "app", "icon.png")]);
make(icon, path.join(root, "app", "apple-icon.png"), "magick", [icon, "-resize", "180x180", path.join(root, "app", "apple-icon.png")]);
// Quality 75: 30 KB against 37 at 85, the same to the eye at 250% (2026-12-14). 320 wide for 1 pixel per point.
make(logo, path.join(media, "logo.webp"), "cwebp", ["-quiet", "-q", "75", "-resize", "560", "0", logo, "-o", path.join(media, "logo.webp")]);
make(logo, path.join(media, "logo-320.webp"), "cwebp", ["-quiet", "-q", "75", "-resize", "320", "0", logo, "-o", path.join(media, "logo-320.webp")]);

const demo = path.join(game, ".scratch", "web-demo");
const play = path.join(root, "public", "play");
if (existsSync(path.join(demo, "index.html"))) {
  rmSync(play, { force: true, recursive: true });
  cpSync(demo, play, { filter: (source) => !source.endsWith(".map"), recursive: true });
  // The demo's pages stay out of search, as Eduardo chose only the language pages to be indexed (2026-12-14).
  for (const file of readdirSync(play).filter((each) => each.endsWith(".html"))) {
    const page = readFileSync(path.join(play, file), "utf8");
    writeFileSync(path.join(play, file), page.replace(/<head>/i, '<head>\n    <meta name="robots" content="noindex">'));
  }
  console.log(`copied the web demo from ${path.relative(root, demo)} (built ${statSync(path.join(demo, "index.html")).mtime.toISOString().slice(0, 10)})`);
} else {
  console.warn(`No web demo at ${demo}: run npm run web-demo in the game's repository. /play/ will be missing.`);
}
