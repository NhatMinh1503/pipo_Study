import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Relative imports: next.config.ts does not resolve the "@/" alias
import { VERSIONED_ASSET_DIRS } from "./lib/assets/asset-dirs";
import { IMMUTABLE_CACHE, securityHeaders } from "./lib/security/headers";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const KUROMOJI_DICT = "./node_modules/kuromoji/dict/**";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content hash of every file in the versioned public folders, keyed by URL path. The app
 * appends it to the URL (lib/assets/asset-url.ts), so these files can be cached for a year
 * and a replaced model still reaches every browser on the next deploy.
 */
function hashPublicAssets(): Record<string, string> {
  const publicDir = path.join(process.cwd(), "public");
  const versions: Record<string, string> = {};
  for (const dir of VERSIONED_ASSET_DIRS) {
    for (const entry of readdirSync(path.join(publicDir, dir), {
      withFileTypes: true,
      recursive: true,
    })) {
      if (!entry.isFile()) continue;
      const file = path.join(entry.parentPath, entry.name);
      const urlPath = `/${path.relative(publicDir, file).split(path.sep).join("/")}`;
      versions[urlPath] = createHash("sha256")
        .update(readFileSync(file))
        .digest("hex")
        .slice(0, 10);
    }
  }
  return versions;
}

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
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_ASSET_VERSIONS: JSON.stringify(hashPublicAssets()),
  },
  async headers() {
    const security = securityHeaders({
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:55421",
      dev: isDev,
      preview: process.env.VERCEL_ENV === "preview",
      // Every E2E flow runs with a CSP guard (e2e/fixtures.ts), so the full policy is enforced
      enforceFullPolicy: true,
    });
    // In development a replaced model must show up on the next reload, so no long caching
    const immutable = isDev
      ? []
      : [
          { source: "/garden3d/:path*", headers: [IMMUTABLE_CACHE] },
          { source: "/garden/:path*", headers: [IMMUTABLE_CACHE] },
          // shiba.png next to the models is drawn through next/image, which has its own cache
          { source: "/mascot/:file(.+\\.glb)", headers: [IMMUTABLE_CACHE] },
        ];
    return [{ source: "/:path*", headers: security }, ...immutable];
  },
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
