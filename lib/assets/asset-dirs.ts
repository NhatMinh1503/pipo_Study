/**
 * Folders under public/ whose files are loaded through `assetPath` (lib/assets/asset-url.ts):
 * their URLs carry a content hash, so next.config.ts lets browsers cache them for a year.
 * next/image does not see that hash, so files it draws (mascot/shiba.png) keep the default
 * caching: in public/mascot only the .glb models get the long Cache-Control.
 *
 * Imported by next.config.ts with a relative path: keep this file free of imports.
 */
export const VERSIONED_ASSET_DIRS = ["garden3d", "garden", "mascot"] as const;
