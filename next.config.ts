import type { NextConfig } from "next";

/** A static site for GitHub Pages: every page is an index.html in its folder, as the privacy pages always were. */
const nextConfig: NextConfig = {
  images: { unoptimized: true },
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
