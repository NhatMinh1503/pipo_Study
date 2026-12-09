import { z } from "zod";

/** Public URL path → short content hash, inlined at build time (lib/assets/asset-url.ts). */
export const assetVersionsSchema = z.record(z.string(), z.string().regex(/^[0-9a-f]{6,64}$/));

export type AssetVersions = Readonly<z.infer<typeof assetVersionsSchema>>;
