import type { NextConfig } from "next";

/** A static site, every page an index.html in its folder as the privacy pages always were, served by Cloudflare. */
const nextConfig: NextConfig = {
  // The stylesheet (3 KiB) goes inside each page, so the first paint waits for no second request.
  experimental: { inlineCss: true },
  images: { unoptimized: true },
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
