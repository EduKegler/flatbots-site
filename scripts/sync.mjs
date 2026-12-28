// Brings what the site shows from the game's repository (a sibling checkout, ../flatbots, or FLATBOTS_GAME), for the
// languages in site.config.json's "published":
//   - content/listings.json: each language's Play name, short and full description from docs/design/store-listing.md,
//     whose numbers tests/store-listing.test.ts checks against src/data, and the screenshots' captions as alt text,
//     from docs/design/art/store/scripts/screenshots.json, the text drawn in them;
//   - content/privacy.json: the privacy policy, from docs/design/privacy-policy.md;
//   - content/privacy-urls.json: every privacy policy address the game opens, which the site must keep serving;
//   - public/media/: the captioned screenshots as 540 x 960 webp and smaller, the Play's trailer made small, its poster,
//     the main art as the hero and the link preview, the logo, and the official Play badges
//     (public/media/scenes/ is the site's own: frames of real runs and the robot of the belt, made by hand);
//   - public/_redirects: a 301 from each published page's other addresses (/pt, /pt.html, /pt/index.html) to it;
//   - public/play/: the web demo (not committed), only when there is none: the one live is brought by the game's
//     `npm run web-demo:publish`, every morning (deploy.mjs), and a build left in the game's .scratch may be older.
// Only the public text and pictures are copied, never the store document's notes.
//   node scripts/sync.mjs            write everything
//   node scripts/sync.mjs --check    exit 1 when content/ no longer matches the game (used by npm run check)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { copyDemo } from "./demo.mjs";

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

/**
 * The 18-second trailer the Play shows in a language: store-listing.md's table of trailers names it by its YouTube
 * title ("Flatbots \| Just one more run (English)"), and its file in the game's .scratch/trailer-19/exports/ is that
 * title with a dash for the bar.
 */
function trailerFile(store) {
  const rows = [...gameFile("docs", "design", "store-listing.md").matchAll(/^\| ([a-z]{2}-[A-Z0-9]+(?:, [a-z]{2}-[A-Z0-9]+)*) \| (Flatbots \\\| [^|]+?) \|/gm)];
  const row = rows.find((each) => each[1].split(", ").includes(store));
  if (!row) throw new Error(`store-listing.md names no trailer for ${store}`);
  return path.join(game, ".scratch", "trailer-19", "exports", `${row[2].replace(" \\| ", " - ")}.mp4`);
}

/** The store's six screenshots in their order, and each language's captions, one pair of lines per screenshot. */
const screenshots = () => gameJson("docs", "design", "art", "store", "scripts", "screenshots.json");

/** The screenshots' widths below 540, for a 240-wide tile: on 1 pixel per point, and on 1.75 (PageSpeed's phone). */
const SHOT_WIDTHS = [270, 432];
const shotFile = (locale, file, width) =>
  `/media/${locale.store}/${file.replace(/\.\w+$/, width ? `-${width}.webp` : ".webp")}`;

function content() {
  const markdown = gameFile("docs", "design", "store-listing.md");
  const { captions, files } = screenshots();
  const listings = {};
  for (const locale of published) {
    const caption = captions[locale.store];
    if (caption?.length !== files.length) throw new Error(`screenshots.json has no caption for each ${locale.store} screenshot`);
    listings[locale.slug] = {
      ...listing(markdown, locale.store),
      shots: files.map((file, index) => ({
        // "Crush hundreds of robots": the caption's two lines as one.
        alt: caption[index].join(" "),
        src: shotFile(locale, file),
        srcSet: [...SHOT_WIDTHS.map((width) => `${shotFile(locale, file, width)} ${width}w`), `${shotFile(locale, file)} 540w`].join(", "),
      })),
      video: { poster: `/media/${locale.store}/poster.webp`, src: `/media/${locale.store}/trailer.mp4` },
    };
  }
  return { listings };
}

/**
 * The privacy policy in every language, from privacy-policy.md's sections, which are named by the language's own name:
 * a title, the date and the paragraphs, a bold opening kept as **bold**.
 */
function policies() {
  const sections = gameFile("docs", "design", "privacy-policy.md").split(/^## /m).slice(1);
  return Object.fromEntries(
    sections.map((section) => {
      const [language, ...rest] = section.replace(/\n---\s*$/, "").split("\n");
      const blocks = rest.join("\n").trim().split(/\n\s*\n/).map((block) => block.split("\n").join(" "));
      const [title, date, ...paragraphs] = blocks;
      if (!title?.startsWith("# ") || paragraphs.length === 0) throw new Error(`privacy-policy.md's ${language} section lacks its title or its text`);
      return [language.trim(), { date, paragraphs, title: title.slice(2) }];
    }),
  );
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
  const lines = [...published.flatMap((each) => [each.path, each.privacy, each.support]), ...config.englishOnly].flatMap((page) => {
    if (page === "/") return ["/index.html / 301"];
    const bare = page.replace(/\/$/, "");
    return [`${bare} ${page} 301`, `${bare}.html ${page} 301`, `${page}index.html ${page} 301`];
  });
  return `${lines.join("\n")}\n`;
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const files = {
  "content/listings.json": json(content()),
  "content/privacy.json": json(policies()),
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

/** A picture as AVIF at a width, cropped first when told how; its transparency is kept. */
function avif(source, target, width, crop) {
  if (existsSync(target) && statSync(target).mtimeMs >= statSync(source).mtimeMs) return;
  const sized = path.join(tmpdir(), `flatbots-${path.basename(target, ".avif")}.png`);
  execFileSync("magick", [source, ...(crop ? ["-crop", crop, "+repage"] : []), "-resize", `${width}x`, sized]);
  make(sized, target, "avifenc", ["-q", "52", "--qalpha", "80", "-s", "3", "-y", "420", sized, target]);
  rmSync(sized);
}

const media = path.join(root, "public", "media");
const store = path.join(game, "docs", "design", "art", "store");
const shotFiles = screenshots().files;
for (const locale of published) {
  const into = path.join(media, locale.store);
  // A screenshot the game renamed or dropped would stay here, committed and deployed: make() never removes a file.
  const wanted = new Set(shotFiles.flatMap((file) => [undefined, ...SHOT_WIDTHS].map((width) => path.basename(shotFile(locale, file, width)))));
  for (const old of existsSync(into) ? readdirSync(into).filter((each) => /^\d\d-.+\.webp$/.test(each) && !wanted.has(each)) : []) {
    rmSync(path.join(into, old));
    console.log(`removed ${path.relative(root, path.join(into, old))}`);
  }
  for (const file of shotFiles) {
    const source = path.join(store, "screenshots", locale.store, file);
    const target = path.join(root, "public", shotFile(locale, file));
    make(source, target, "cwebp", ["-quiet", "-q", "80", "-resize", "540", "960", source, "-o", target]);
    // Smaller ones, which the browser picks on screens of fewer pixels per point (the page's srcset). Quality 70: the
    // set of 2026-12-17, with its painted floors, weighs 252 KiB at 432 against 275 at 76, the same to the eye at 200%,
    // and the page's opening pictures stay under their 380 KiB (tests/browser.test.mjs).
    for (const width of SHOT_WIDTHS) {
      const smaller = path.join(root, "public", shotFile(locale, file, width));
      make(source, smaller, "cwebp", ["-quiet", "-q", "70", "-resize", `${width}`, `${(width * 16) / 9}`, source, "-o", smaller]);
    }
  }
  const video = trailerFile(locale.store);
  if (!existsSync(video)) throw new Error(`No trailer for ${locale.store}: ${video}`);
  const trailer = path.join(into, "trailer.mp4");
  make(video, trailer, "ffmpeg", [
    ...["-loglevel", "error", "-y", "-i", video, "-vf", "scale=540:960", "-c:v", "libx264", "-crf", "28"],
    ...["-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", trailer],
  ]);
  const poster = path.join(into, "poster.webp");
  const frame = path.join(tmpdir(), `flatbots-poster-${locale.store}.png`);
  if (!existsSync(poster) || statSync(poster).mtimeMs < statSync(trailer).mtimeMs) {
    // The crowd under the press at 0.3 s, the trailer's first scene, from the full-size video: at 0.8 s it shows the hit
    // of 822 that the first screenshot beside it shows too, and the end card would repeat the logo above it. 360 wide at
    // quality 60: 33 KB against 47 at 432 and 70, with no difference in a tile at most 204 wide (2026-12-19). A poster
    // has one address for every screen, and it loads with the page.
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", "0.3", "-i", video, "-frames:v", "1", "-vf", "scale=360:640", frame]);
    make(frame, poster, "cwebp", ["-quiet", "-q", "60", frame, "-o", poster]);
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

// The game's main art, the robots running from the press (docs/design/art/art-bible.md, "Arte principal"), the page's
// largest paint: its green and orange robots, beside the title on a computer and over it on a phone, where the crop is
// closer so that the menu of languages stays clear of their heads and the logo of their feet. AVIF weighs half of WebP
// at these sizes, which on the phone brings that paint from 2.5 s to 1.6 s (2026-12-19); the WebP is for the browsers
// without it.
const scene = path.join(store, "key-art.jpg");
const BESIDE = "2560x1984+1280+0";
for (const width of [768, 1000, 1254]) avif(scene, path.join(media, "hero", `press-${width}.avif`), width, BESIDE);
for (const width of [512, 768, 1000]) avif(scene, path.join(media, "hero", `press-phone-${width}.avif`), width, "2714x1846+1126+0");
const fallback = path.join(media, "hero", "press.webp");
make(scene, fallback, "cwebp", ["-quiet", "-q", "78", "-crop", "1280", "0", "2560", "1984", "-resize", "1000", "0", scene, "-o", fallback]);
const logo = path.join(game, "public", "art", "brand", "flatbots-logo.webp");
// The link preview, at the 1200 x 630 the networks crop to: the same art, with the logo on the floor under the robots.
const og = path.join(media, "og.jpg");
if (existsSync(og) && statSync(og).mtimeMs < Math.max(statSync(scene).mtimeMs, statSync(logo).mtimeMs)) rmSync(og);
make(scene, og, "magick", [
  ...[scene, "-crop", "3840x2016+0+330", "+repage", "-resize", "1200x630"],
  ...["(", logo, "-resize", "470x", ")", "-gravity", "south", "-geometry", "+0+20", "-composite"],
  ...["-quality", "84", og],
]);
const icon = path.join(store, "play-icon-512.png");
make(icon, path.join(root, "app", "icon.png"), "magick", [icon, "-resize", "192x192", path.join(root, "app", "icon.png")]);
make(icon, path.join(root, "app", "apple-icon.png"), "magick", [icon, "-resize", "180x180", path.join(root, "app", "apple-icon.png")]);
// 560 wide weighs 14 KB as AVIF against 30 as WebP, the same to the eye, on the line the art arrives by (2026-12-19).
for (const width of [320, 560, 1000]) avif(logo, path.join(media, "logo", `logo-${width}.avif`), width);
const plainLogo = path.join(media, "logo", "logo.webp");
make(logo, plainLogo, "cwebp", ["-quiet", "-q", "75", "-resize", "560", "0", logo, "-o", plainLogo]);

const play = path.join(root, "public", "play");
if (!existsSync(path.join(play, "index.html"))) {
  const demo = path.join(game, ".scratch", "web-demo");
  if (existsSync(path.join(demo, "index.html"))) {
    copyDemo(demo, play);
    console.log(`copied the web demo from ${path.relative(root, demo)}`);
  } else {
    console.warn(`No web demo at ${demo}: run npm run web-demo in the game's repository. /play/ will be missing.`);
  }
}
