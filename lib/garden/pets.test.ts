import { describe, expect, it } from "vitest";

import { gardenAsset } from "./assets";
import { PET_IDS, isPetId, petFrames } from "./pets";

describe("garden pets", () => {
  // The moss slime and the ember spirit were retired (companion-pet spec §3.2)
  it("has four slime pets, the first one keeping its old shop id", () => {
    expect(PET_IDS).toEqual([
      "deco-slime",
      "pet-slime-water",
      "pet-slime-sakura",
      "pet-slime-cloud",
    ]);
  });

  it("draws every pet with three same-sized frames from the garden manifest", () => {
    for (const id of PET_IDS) {
      const [idle, ...others] = petFrames(id).map(gardenAsset);
      expect(idle?.kind).toBe("sprite");
      for (const frame of others) expect(frame).toEqual(idle);
    }
  });

  it("tells pets from other shop items", () => {
    expect(isPetId("pet-slime-cloud")).toBe(true);
    expect(isPetId("deco-pond")).toBe(false);
    expect(isPetId("pet-fox")).toBe(false);
  });
});
