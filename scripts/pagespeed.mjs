// Runs PageSpeed Insights on the live site, phone and computer, and prints what pagespeed.web.dev would show: the four
// scores, the five metrics and every audit that did not pass. The whole reports go to .scratch/pagespeed/. The API
// key is the "PageSpeed (terminal)" key of the flatbots-play Google Cloud project (eduardo@kegler.dev), allowed to call
// the PageSpeed Insights API only, read from PAGESPEED_KEY or the macOS Keychain item flatbots-pagespeed:
//   npm run pagespeed            # https://flatbots.kegler.dev/
//   npm run pagespeed -- /pt/    # another page of the site, or any address
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const site = "https://flatbots.kegler.dev";
const target = new URL(process.argv[2] ?? "/", site).href;

const keychainKey = () => {
  try {
    return execFileSync("security", ["find-generic-password", "-s", "flatbots-pagespeed", "-w"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    throw new Error("No API key: set PAGESPEED_KEY, or add it to the Keychain as flatbots-pagespeed.");
  }
};
const key = process.env.PAGESPEED_KEY ?? keychainKey();

const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const METRICS = ["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index"];
const SCORED = new Set(["binary", "numeric", "metricSavings"]);

async function run(strategy) {
  const query = new URLSearchParams({ strategy, url: target });
  for (const category of CATEGORIES) query.append("category", category);
  // The key goes in a header, so it never shows in an address that something might log.
  const response = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${query}`, { headers: { "X-Goog-Api-Key": key } });
  const body = await response.json();
  if (!response.ok) throw new Error(`${strategy}: ${response.status} ${body.error?.message ?? ""}`);
  return body;
}

const reports = await Promise.all(["mobile", "desktop"].map(async (strategy) => [strategy, await run(strategy)]));
const dir = path.join(root, ".scratch", "pagespeed");
mkdirSync(dir, { recursive: true });

for (const [strategy, report] of reports) {
  writeFileSync(path.join(dir, `${strategy}.json`), JSON.stringify(report, null, 2));
  const { audits, categories, lighthouseVersion } = report.lighthouseResult;
  const scores = CATEGORIES.map((id) => `${categories[id].title} ${Math.round(categories[id].score * 100)}`).join(" · ");
  console.log(`\n${strategy === "mobile" ? "Phone" : "Computer"}, ${target} (Lighthouse ${lighthouseVersion})\n  ${scores}`);
  console.log(`  ${METRICS.map((id) => `${audits[id].title} ${audits[id].displayValue}`).join(" · ")}`);
  console.log(`  Real visitors: ${report.loadingExperience?.overall_category ?? "not enough data yet"}`);
  const listed = new Set(CATEGORIES.flatMap((id) => categories[id].auditRefs.map((ref) => ref.id)));
  const failed = [...listed]
    .map((id) => audits[id])
    .filter((audit) => audit && !METRICS.includes(audit.id) && SCORED.has(audit.scoreDisplayMode) && audit.score !== null && audit.score < 0.9);
  for (const audit of failed) console.log(`  - ${audit.title}${audit.displayValue ? ` (${audit.displayValue})` : ""}`);
}
console.log(`\nWhole reports in ${path.relative(root, dir)}/.`);
