import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Puts the game's web demo in the site, over the one before. The files in assets/ carry a hash in their names and stay:
 * a page opened before a publication goes on asking for its own, and would lose a floor or a language halfway through a
 * game. A build whose floors did not change adds about 1.5 MB, and Cloudflare is sent only the files it does not have.
 */
export function copyDemo(demo, play) {
  for (const old of existsSync(play) ? readdirSync(play).filter((each) => each !== "assets") : []) {
    rmSync(path.join(play, old), { recursive: true });
  }
  cpSync(demo, play, { filter: (source) => !source.endsWith(".map"), recursive: true });
  // The demo's pages stay out of search, as Eduardo chose only the language pages to be indexed (2026-12-14).
  for (const file of readdirSync(play).filter((each) => each.endsWith(".html"))) {
    const page = readFileSync(path.join(play, file), "utf8");
    writeFileSync(path.join(play, file), page.replace(/<head>/i, '<head>\n    <meta name="robots" content="noindex">'));
  }
}
