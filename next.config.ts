import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const KUROMOJI_DICT = "./node_modules/kuromoji/dict/**";

const nextConfig: NextConfig = {
  // E2E runs its own dev server next to `npm run dev`; a separate build dir avoids the dev lock
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // kuromoji loads its dictionary from node_modules at runtime; keep it out of the bundle
  serverExternalPackages: ["kuromoji"],
  // Self-contained server for the Docker image (S29); `next dev` ignores it
  output: "standalone",
  // The dictionary (18 MB) is read from a computed path at runtime, so file tracing cannot see
  // it. Only the routes that tokenize Japanese get a copy: "/**" put it in every function and
  // filled Vercel's 10 GB functions storage across deployments (75% by 2026-12-08)
  outputFileTracingIncludes: {
    "/lessons/*/translate": [KUROMOJI_DICT],
    "/lessons/*/cloze": [KUROMOJI_DICT],
    "/api/dictionary/warm": [KUROMOJI_DICT],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
