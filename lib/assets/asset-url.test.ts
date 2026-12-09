import { describe, expect, it } from "vitest";

import { assetPath, parseAssetVersions, versionedPath } from "./asset-url";

describe("parseAssetVersions", () => {
  it("reads the map inlined at build time", () => {
    const raw = JSON.stringify({ "/garden3d/pine-4.glb": "1a2b3c4d5e" });
    expect(parseAssetVersions(raw)).toEqual({ "/garden3d/pine-4.glb": "1a2b3c4d5e" });
  });

  it("treats a missing, empty or broken value as no versions", () => {
    expect(parseAssetVersions(undefined)).toEqual({});
    expect(parseAssetVersions("")).toEqual({});
    expect(parseAssetVersions("{not json")).toEqual({});
    expect(parseAssetVersions("[1,2]")).toEqual({});
  });

  it("rejects values that are not short hex hashes", () => {
    expect(parseAssetVersions(JSON.stringify({ "/a.glb": "../../etc" }))).toEqual({});
    expect(parseAssetVersions(JSON.stringify({ "/a.glb": 42 }))).toEqual({});
  });
});

describe("versionedPath", () => {
  const versions = { "/mascot/shiba.glb": "abc123def0" };

  it("appends the content hash of a known file", () => {
    expect(versionedPath("/mascot/shiba.glb", versions)).toBe("/mascot/shiba.glb?v=abc123def0");
  });

  it("leaves an unknown file as it is", () => {
    expect(versionedPath("/mascot/fox.glb", versions)).toBe("/mascot/fox.glb");
  });
});

describe("assetPath", () => {
  it("returns the plain path when the build did not inline any versions", () => {
    expect(assetPath("/garden3d/island.glb")).toBe("/garden3d/island.glb");
  });
});
