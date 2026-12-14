// Publishes the site: runs every check, then pushes out/ as the only commit of the gh-pages branch, which GitHub Pages
// serves at https://flatbots.kegler.dev/. The branch is replaced on each deploy, so the web demo's 40 MB never pile up
// in history; main keeps the source. Run from the site's repository, on main, with the game's repository beside it
// and its web demo built (npm run web-demo there):
//   npm run deploy
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const run = (command, args, cwd = root) => execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();

const clean = () => run("git", ["status", "--porcelain"]) === "";
if (!clean()) throw new Error("Commit or drop the changes first: the deploy names main's commit.");
run("npm", ["run", "sync"]);
if (!clean()) throw new Error("npm run sync changed the site: commit what it brought from the game, then deploy.");
execFileSync("npm", ["run", "check"], { cwd: root, stdio: "inherit" });

const source = run("git", ["rev-parse", "--short", "HEAD"]);
const remote = run("git", ["remote", "get-url", "origin"]);
const stage = mkdtempSync(path.join(tmpdir(), "flatbots-site-"));
try {
  cpSync(path.join(root, "out"), stage, { recursive: true });
  run("git", ["init", "-q", "-b", "gh-pages"], stage);
  run("git", ["add", "-A"], stage);
  run("git", ["-c", "user.name=Eduardo Kegler", "commit", "-q", "-m", `Site built from ${source}`], stage);
  execFileSync("git", ["push", "--force", remote, "gh-pages"], { cwd: stage, stdio: "inherit" });
  console.log(`Pushed the site built from ${source} to gh-pages. GitHub Pages serves it within a minute or two.`);
} finally {
  rmSync(stage, { force: true, recursive: true });
}
