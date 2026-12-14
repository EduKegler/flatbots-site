// Publishes the site: brings the game's text, pictures and demo, runs every check, then uploads out/ to the Cloudflare
// Worker that serves https://flatbots.kegler.dev/ (wrangler.jsonc). Run from the site's repository, on a committed
// tree, with the game's repository beside it and its web demo built (npm run web-demo there), after `npx wrangler
// login` with eduardo@kegler.dev:
//   npm run deploy
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const run = (command, args) => execFileSync(command, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
const clean = () => run("git", ["status", "--porcelain"]) === "";

if (!clean()) throw new Error("Commit or drop the changes first: what goes live should be what main holds.");
run("npm", ["run", "sync"]);
if (!clean()) throw new Error("npm run sync changed the site: commit what it brought from the game, then deploy.");
execFileSync("npm", ["run", "check"], { cwd: root, stdio: "inherit" });
execFileSync("npx", ["wrangler", "deploy"], { cwd: root, env: { ...process.env, WRANGLER_HIDE_BANNER: "true" }, stdio: "inherit" });
