import type { NextConfig } from "next";

// Pretty URLs without bracket folders (GitHub web drag-upload fails on
// [ ] folder names, so routes use query params and rewrites map the
// pretty shapes onto them).
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/surah/:id", destination: "/surah?id=:id" },
      { source: "/reciter/:slug", destination: "/reciter?slug=:slug" },
    ];
  },
};
export default nextConfig;
