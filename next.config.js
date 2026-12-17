/*
 * Plain language:
 * Keep local previews separate from production builds and serve Clio's live
 * world at its Cromblog address as GitHub publishes each daily update.
 *
 * Technical role:
 * Select Next's output directory by phase. Proxy /clio assets to the canonical
 * Pages deployment, normalize its entry URL, and avoid caching its HTML snapshot.
 */
const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @param {string} phase @returns {import('next').NextConfig} */
module.exports = (phase) => ({
  reactStrictMode: true,
  // A production build must not clear files used by the running local preview.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  async redirects() {
    return [{ source: "/clio", destination: "/clio/index.html", permanent: false }];
  },
  async rewrites() {
    return [{ source: "/clio/:path*", destination: "https://mcrombie.github.io/clio/:path*" }];
  },
  async headers() {
    return [{ source: "/clio/index.html", headers: [{ key: "Cache-Control", value: "no-store" }] }];
  }
});
