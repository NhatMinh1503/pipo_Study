import { type AssetVersions, assetVersionsSchema } from "@/lib/schemas/assets";

/**
 * Files in public/ that the app loads by URL (3D models, garden pictures) carry a short hash
 * of their content in the query string. Browsers may then keep them for a year (see the
 * Cache-Control rules in next.config.ts) and still fetch a replaced model right away,
 * because a new file means a new URL.
 *
 * next.config.ts hashes the folders in VERSIONED_ASSET_DIRS (./asset-dirs.ts) at build time
 * and inlines the map as NEXT_PUBLIC_ASSET_VERSIONS. Unit tests and scripts run without it,
 * so a path with no known version is returned unchanged.
 */

/** Reads the inlined map; anything missing or malformed means "no versions". */
export function parseAssetVersions(raw: string | undefined): AssetVersions {
  if (!raw) return {};
  try {
    const parsed = assetVersionsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

/** `/garden3d/pine-4.glb` → `/garden3d/pine-4.glb?v=1a2b3c4d5e` when the hash is known. */
export function versionedPath(path: string, versions: AssetVersions): string {
  const version = versions[path];
  return version ? `${path}?v=${version}` : path;
}

// Must stay a literal `process.env.NEXT_PUBLIC_…` access so Next.js can inline it
const BUILD_VERSIONS = parseAssetVersions(process.env.NEXT_PUBLIC_ASSET_VERSIONS);

/** URL of a file in public/ (path starting with "/"), with its content hash when known. */
export function assetPath(path: string): string {
  return versionedPath(path, BUILD_VERSIONS);
}
