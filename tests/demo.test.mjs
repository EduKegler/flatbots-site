// The web demo going from one build to the next in public/play (scripts/demo.mjs).
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { copyDemo } from "../scripts/demo.mjs";

function build(folder, files) {
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    writeFileSync(path.join(folder, file), text);
  }
}

test("a page opened before a publication still finds its files, and a new one gets the new demo", (t) => {
  const folder = mkdtempSync(path.join(tmpdir(), "flatbots-demo-"));
  t.after(() => rmSync(folder, { recursive: true }));
  const play = path.join(folder, "play");
  const [first, second] = [path.join(folder, "first"), path.join(folder, "second")];
  build(first, {
    "art/old.webp": "old",
    "assets/floor_b-AAAA.webp": "floor",
    "assets/index-AAAA.js": "first",
    "index.html": '<head><script src="./assets/index-AAAA.js"></script></head>',
  });
  build(second, {
    "assets/index-BBBB.js": "second",
    "assets/index-BBBB.js.map": "map",
    "index.html": '<head><script src="./assets/index-BBBB.js"></script></head>',
  });

  copyDemo(first, play);
  copyDemo(second, play);
  // npm run deploy syncs again what npm run sync brought.
  copyDemo(second, play);

  const read = (file) => readFileSync(path.join(play, file), "utf8");
  assert.equal(read("assets/index-AAAA.js"), "first");
  assert.equal(read("assets/floor_b-AAAA.webp"), "floor");
  assert.equal(read("assets/index-BBBB.js"), "second");
  assert.match(read("index.html"), /index-BBBB\.js/);
  assert.equal(read("index.html").match(/noindex/g).length, 1);
  assert.ok(!existsSync(path.join(play, "art/old.webp")), "a file with no hash in its name goes with its demo");
  assert.ok(!existsSync(path.join(play, "assets/index-BBBB.js.map")), "the source maps are not published");
});
