import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { assetUrl, GARDEN_ASSETS, gardenAsset } from "./assets";
import { PET_IDS, petFrames } from "./pets";

const ids = Object.keys(GARDEN_ASSETS);

// The 3D garden draws only a few flat pictures; the 2D-garden art was removed on 2026-12-09
describe("garden asset manifest", () => {
  it("lists the pictures the 3D garden and the shop thumbnail script still use", () => {
    expect(ids).toHaveLength(22);
    expect(ids).toEqual(
      expect.arrayContaining([
        "koi-a",
        "koi-b",
        "petal",
        "deco-pond",
        "deco-bridge",
        "tree-maple-mature",
        "tree-sakura-mature-bloom",
      ]),
    );
  });

  it("keeps all three frames of every pet (pets without a 3D model are drawn from them)", () => {
    for (const pet of PET_IDS) {
      for (const frame of petFrames(pet)) expect(ids, frame).toContain(frame);
    }
  });

  it("ships a file for every listed picture", () => {
    for (const id of ids) {
      expect(existsSync(join(process.cwd(), "public", `garden/${id}@2x.png`)), id).toBe(true);
    }
  });

  it("puts every anchor inside its image", () => {
    for (const id of ids) {
      const asset = gardenAsset(id);
      expect(asset.anchor.x, id).toBeGreaterThanOrEqual(0);
      expect(asset.anchor.x, id).toBeLessThanOrEqual(asset.width);
      expect(asset.anchor.y, id).toBeGreaterThanOrEqual(0);
      expect(asset.anchor.y, id).toBeLessThanOrEqual(asset.height);
    }
  });

  it("serves @2x files from /garden/", () => {
    expect(assetUrl("koi-a")).toBe("/garden/koi-a@2x.png");
  });

  it("rejects an unknown asset id", () => {
    expect(() => gardenAsset("pipo-body")).toThrow();
  });
});
