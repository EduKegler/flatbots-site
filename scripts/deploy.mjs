// Publishes the site: runs every check, then uploads out/ to the Cloudflare Worker that serves
// https://flatbots.kegler.dev/ (wrangler.jsonc). Run from the site's repository, on a committed tree, with the game's
// repository beside it, after `npx wrangler login` with studio@kegler.dev:
//   npm run deploy                      the site: the game's text and pictures of now, with the demo it already has
//   npm run deploy -- --demo <folder>   only another demo: the game's `npm run web-demo:publish` runs this every
//                                       morning, with FLATBOTS_GAME naming the checkout it built the demo in
import { execFileSync } from "node:child_process";
import path from "node:path";
import { parseArgs } from "node:util";
import { copyDemo } from "./demo.mjs";

const root = path.resolve(import.meta.dirname, "..");
const { demo } = parseArgs({ options: { demo: { type: "string" } } }).values;
const run = (command, args) => execFileSync(command, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
const clean = () => run("git", ["status", "--porcelain"]) === "";

if (!clean()) throw new Error("Commit or drop the changes first: what goes live should be what main holds.");
if (demo === undefined) {
  run("npm", ["run", "sync"]);
  if (!clean()) throw new Error("npm run sync changed the site: commit what it brought from the game, then deploy.");
} else {
  copyDemo(path.resolve(demo), path.join(root, "public", "play"));
}
execFileSync("npm", ["run", "check"], { cwd: root, stdio: "inherit" });
execFileSync("npx", ["wrangler", "deploy"], { cwd: root, env: { ...process.env, WRANGLER_HIDE_BANNER: "true" }, stdio: "inherit" });
