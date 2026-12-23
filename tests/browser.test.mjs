// The pages as a phone opens them, in Chromium (playwright-core's, the one the game's browser tests use). Run after the
// build: npm test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { after, test } from "node:test";
import { chromium } from "playwright-core";
import { serveOut } from "./serve.mjs";

const config = JSON.parse(readFileSync(path.join(import.meta.dirname, "..", "site.config.json"), "utf8"));
const published = config.locales.filter((each) => config.published.includes(each.slug));

// Started by the first test that runs, so a run that filters every test out starts nothing and ends at once.
const site = { origin: "", close: async () => undefined };
/** @type {import("playwright-core").Browser | undefined} */
let browser;

after(async () => {
  await browser?.close();
  await site.close();
});

const PHONE = { deviceScaleFactor: 2, hasTouch: true, isMobile: true, viewport: { height: 640, width: 360 } };

/** Opens a path, on a small phone unless told otherwise, and records every request until the network is quiet. */
async function open(urlPath, device = PHONE) {
  if (!browser) {
    Object.assign(site, await serveOut());
    browser = await chromium.launch({ args: ["--use-angle=metal"] });
  }
  const page = await browser.newPage(device);
  /** @type {string[]} */
  const requests = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto(`${site.origin}${urlPath}`, { waitUntil: "networkidle" });
  return { page, requests };
}

// The phone, held sideways too, where the art alone would fill the window, and a 1366 x 768 laptop's window under the
// browser's bars.
const SIDEWAYS = { ...PHONE, viewport: { height: 360, width: 740 } };
const LAPTOP = { viewport: { height: 657, width: 1366 } };
for (const { path: urlPath } of published) {
  for (const [selector, device, name] of [
    [".badge", PHONE, "the Google Play badge shows whole without scrolling on a 360 x 640 phone"],
    [".badge", SIDEWAYS, "the Google Play badge shows whole without scrolling on a phone held sideways"],
    [".demo", LAPTOP, "the badge and the demo button beside it show whole on a 1366 x 657 laptop window"],
  ]) {
    test(`${urlPath}: ${name}`, async () => {
      const { page } = await open(urlPath, device);
      const box = await page.locator(selector).first().boundingBox();
      assert.ok(box, `no ${selector}`);
      const height = device.viewport.height;
      assert.ok(box.y >= 0 && box.y + box.height <= height, `${selector} spans ${box.y} to ${box.y + box.height} of ${height}`);
      await page.close();
    });
  }
}

test("/: the language menu shows every language on a 360 x 640 phone, closes on a tap elsewhere, and leads to a page", async () => {
  const { page } = await open("/");
  const menu = page.locator(".languages");
  const others = published.filter((each) => each.path !== "/");
  await menu.locator("summary").tap();
  for (const each of others) {
    const box = await menu.locator(`a[href="${each.path}"]`).boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 360 && box.y + box.height <= 640, `${each.slug} is off the screen: ${JSON.stringify(box)}`);
  }
  await page.locator(".short").tap({ position: { x: 5, y: 5 } });
  await menu.locator("nav").waitFor({ state: "hidden" });
  await menu.locator("summary").tap();
  const last = others.at(-1);
  await menu.locator(`a[href="${last?.path}"]`).tap();
  await page.waitForURL(`${site.origin}${last?.path}`);
  await page.close();
});

test("/: Google Play is told where a visitor of the site came from, when it is a place the link knows", async () => {
  /** @param {string} [referer] */
  const campaignFrom = async (referer) => {
    const { page } = await open("/");
    await page.goto(`${site.origin}/`, { referer, waitUntil: "networkidle" });
    await page.route("https://play.google.com/**", (route) => route.fulfill({ body: "Play" }));
    await page.locator(".badge").first().tap();
    await page.waitForURL("https://play.google.com/**");
    const { searchParams } = new URL(page.url());
    await page.close();
    const toTheStore = `utm_source=${searchParams.get("utm_source")}&utm_campaign=${searchParams.get("utm_campaign")}`;
    assert.equal(searchParams.get("referrer"), toTheStore, "the store and the app hear different places");
    return [searchParams.get("utm_source"), searchParams.get("utm_campaign")];
  };
  assert.deepEqual(await campaignFrom(), ["site", "en"]);
  assert.deepEqual(await campaignFrom("https://www.reddit.com/"), ["site", "reddit"]);
  assert.deepEqual(await campaignFrom("https://www.google.com/"), ["site", "google"]);
  assert.deepEqual(await campaignFrom("https://example.com/"), ["site", "en"]);
});

// PageSpeed's phone, a Moto G Power: the pictures it fetches on opening the page share a slow line with the art behind
// the title, its largest paint. 2026-12-19: 298 KiB (the art at 768, the logo, the badge, the poster, the 6 screenshots at
// 270, the belt's 2 robots and the 3 frames beside the texts), from 444 with larger screenshots, logo and poster.
test("/: on a phone of 1.75 pixels per point the pictures fetched on opening weigh at most 380 KiB", async () => {
  const { page } = await open("/", { deviceScaleFactor: 1.75, hasTouch: true, isMobile: true, viewport: { height: 823, width: 412 } });
  const pictures = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter((entry) => /\.(avif|webp|png|jpg)$/.test(new URL(entry.name).pathname))
      .map((entry) => [new URL(entry.name).pathname, entry.encodedBodySize]),
  );
  const kib = Math.round(pictures.reduce((sum, [, bytes]) => sum + bytes, 0) / 1024);
  assert.ok(kib <= 380, `${kib} KiB: ${pictures.map(([name, bytes]) => `${name} ${Math.round(bytes / 1024)}`).join(", ")}`);
  await page.close();
});

test("/: a screen of one pixel per point fetches the half-size screenshots, never the full ones", async () => {
  const { page, requests } = await open("/", { deviceScaleFactor: 1, viewport: { height: 800, width: 1280 } });
  await page.locator(".shots img").evaluateAll(async (images) => {
    for (const image of images) image.loading = "eager";
    await Promise.all(images.map((image) => image.decode().catch(() => undefined)));
  });
  const shots = requests.map((url) => new URL(url).pathname).filter((each) => /\/0\d-[^/]+\.webp$/.test(each));
  assert.equal(shots.length, 6, shots.join(", "));
  assert.deepEqual(shots.filter((each) => !each.endsWith("-270.webp")), [], "larger screenshots fetched");
  await page.close();
});

test("/: opening the page fetches only the site's own files, never the game or the video", async () => {
  const { page, requests } = await open("/");
  const elsewhere = requests.filter((url) => !url.startsWith(site.origin));
  assert.deepEqual(elsewhere, [], "requests to another site");
  const paths = requests.map((url) => new URL(url).pathname);
  assert.deepEqual(paths.filter((each) => each.startsWith("/play/")), [], "the game loaded before a tap");
  assert.deepEqual(paths.filter((each) => each.endsWith(".mp4")), [], "the video loaded before a tap");
  // 2026-12-19: the page (its stylesheet inside it), the font, Next's 5 scripts and the trailer button's (590 bytes),
  // the logo, the badge, the hero, the video's poster, and the 6 screenshots, the belt's 2 robots and the 3 frames
  // beside the texts, which Chromium fetches early though they are lazy, being close to the fold.
  assert.ok(requests.length <= 23, `${requests.length} requests: ${paths.join(", ")}`);
  await page.close();
});

test("/: the big button over the trailer's cover plays it, then leaves", async () => {
  const { page, requests } = await open("/");
  const button = page.getByRole("button", { name: "Play the trailer" });
  await button.click();
  // Playwright's Chromium cannot decode H.264, so the video is followed to its fetch, not to a moving frame.
  await button.waitFor({ state: "detached" });
  await page.waitForFunction(() => document.querySelector("video")?.paused === false || document.querySelector("video")?.error);
  assert.ok(requests.some((url) => url.endsWith("/trailer.mp4")), "the trailer was not fetched");
  await page.close();
});

test("/: a tap on a screenshot shows it large, and the button on it closes it", async () => {
  const { page } = await open("/");
  const [first] = await page.locator(".shots img").all();
  const name = await first.getAttribute("alt");
  await first.tap();
  const large = page.locator(".closeup").getByAltText(name ?? "");
  await large.waitFor({ state: "visible" });
  const [small, box] = [await first.boundingBox(), await large.boundingBox()];
  assert.ok(small && box && box.width > small.width * 1.8, `${box?.width} wide from ${small?.width}`);
  assert.ok(box.x >= 0 && box.x + box.width <= 360 && box.y >= 0 && box.y + box.height <= 640, JSON.stringify(box));
  await page.getByRole("button", { name: "Close" }).tap();
  await large.waitFor({ state: "hidden" });
  await page.close();
});

test("/: the demo button opens the game, which boots from the site with every file found", async () => {
  const { page } = await open("/");
  /** @type {string[]} */
  const missing = [];
  page.on("response", (response) => {
    if (response.status() >= 400) missing.push(`${response.status()} ${response.url()}`);
  });
  await page.getByRole("link", { name: "Play the demo in your browser" }).first().click();
  await page.waitForURL(`${site.origin}/play/`);
  // The splash leaves the page once the game is up, and the home's power button shows.
  await page.locator("#boot").waitFor({ state: "detached", timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  assert.deepEqual(missing, []);
  assert.ok((await page.locator("canvas").count()) > 0, "the game drew no canvas");
  await page.getByText(/^start$/i).waitFor({ state: "visible", timeout: 10_000 });
  await page.close();
});

test("/: a wide screen shows the trailer and every screenshot, none past the edge", async () => {
  const { page } = await open("/", { viewport: { height: 900, width: 1440 } });
  const boxes = await page.locator(".shots > *").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
  assert.equal(boxes.length, 7);
  for (const box of boxes) assert.ok(box.left >= 0 && box.right <= 1440, `a tile spans ${box.left} to ${box.right}`);
  await page.close();
});

test("/: the keyboard reaches the gallery after the demo link, and the arrow keys scroll it", async () => {
  // 900 wide, where the gallery still scrolls.
  const { page } = await open("/", { viewport: { height: 800, width: 900 } });
  await page.getByRole("link", { name: "Play the demo in your browser" }).first().focus();
  await page.keyboard.press("Tab");
  const gallery = page.getByRole("region", { name: "Screenshots" });
  assert.ok(await gallery.evaluate((element) => element === document.activeElement), "Tab skipped the gallery");
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => (document.querySelector(".shots")?.scrollLeft ?? 0) > 0);
  await page.close();
});

test("/games-like-nodebuster-android/: the page and its table fit a 360 px phone, and it fetches only the site's own files", async () => {
  const { page, requests } = await open("/games-like-nodebuster-android/");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  const cells = await page.locator("th, td").evaluateAll((all) => all.map((cell) => [cell.textContent, cell.scrollWidth - cell.clientWidth, cell.getBoundingClientRect().right]));
  assert.equal(cells.length, 28);
  for (const [text, over, right] of cells) assert.ok(over <= 0 && right <= 360, `"${text}" goes ${over} px out of its cell, which ends at ${right}`);
  assert.deepEqual(requests.filter((url) => !url.startsWith(site.origin)), []);
  await page.close();
});

test("/games-like-nodebuster-android/: who comes from Google still counts for this page on Google Play", async () => {
  const { page } = await open("/games-like-nodebuster-android/");
  await page.goto(`${site.origin}/games-like-nodebuster-android/`, { referer: "https://www.google.com/", waitUntil: "networkidle" });
  await page.route("https://play.google.com/**", (route) => route.fulfill({ body: "Play" }));
  await page.locator(".badge").tap();
  await page.waitForURL("https://play.google.com/**");
  assert.equal(new URL(page.url()).searchParams.get("referrer"), "utm_source=site&utm_campaign=nodebuster");
  await page.close();
});
