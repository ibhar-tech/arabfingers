import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // Every page is a plain file in out/. Cloudflare serves the files with no code
  // in front (wrangler.jsonc), so there is no CPU limit, no daily request limit
  // and nothing to wake up. Redirects: scripts/finish-export.mjs. Headers:
  // public/_headers.
  output: "export",
  // No server means no picture resizer: ship every picture at its display size.
  images: { unoptimized: true },
  // Cloudflare keeps .next/cache between builds. Once (22 Dec 2026) a build with that
  // cache came out with an old stylesheet and no error, so every build starts clean.
  experimental: { turbopackFileSystemCacheForBuild: false },
};

export default withNextIntl(nextConfig);
