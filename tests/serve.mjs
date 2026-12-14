// Serves out/ as Cloudflare (wrangler.jsonc) and GitHub Pages do: a folder answers with its index.html, anything missing with 404.html.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

export const OUT = path.resolve(import.meta.dirname, "..", "out");

const TYPES = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".ttf": "font/ttf",
  ".txt": "text/plain",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

/** Starts the server on a free port; resolves to its origin and a close function. */
export async function serveOut() {
  const server = createServer((request, response) => {
    let file = path.join(OUT, decodeURIComponent(new URL(request.url ?? "/", "http://site").pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!file.startsWith(OUT) || !existsSync(file)) {
      response.statusCode = 404;
      response.setHeader("content-type", TYPES[".html"]);
      response.end(readFileSync(path.join(OUT, "404.html")));
      return;
    }
    response.setHeader("content-type", TYPES[path.extname(file)] ?? "application/octet-stream");
    response.end(readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = /** @type {import("node:net").AddressInfo} */ (server.address());
  return { close: () => new Promise((resolve) => server.close(resolve)), origin: `http://127.0.0.1:${port}` };
}
