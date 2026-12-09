import { describe, expect, it } from "vitest";

import { companionModelUrl, mascotLoadPlan, type DeviceHints } from "./load-plan";

const DESKTOP: DeviceHints = { narrowScreen: false, saveData: false, effectiveType: "4g" };

describe("mascotLoadPlan", () => {
  it("loads the full model on a desktop with a good connection", () => {
    expect(mascotLoadPlan(DESKTOP)).toBe("full");
  });

  it("loads the full model when the browser says nothing about the network (Safari, Firefox)", () => {
    expect(mascotLoadPlan({ ...DESKTOP, effectiveType: null })).toBe("full");
  });

  it("loads the compact model on a phone-sized screen", () => {
    expect(mascotLoadPlan({ ...DESKTOP, narrowScreen: true })).toBe("compact");
    expect(mascotLoadPlan({ ...DESKTOP, narrowScreen: true, effectiveType: null })).toBe("compact");
  });

  it("loads the compact model on 3G, even on a wide screen", () => {
    expect(mascotLoadPlan({ ...DESKTOP, effectiveType: "3g" })).toBe("compact");
  });

  it("skips the mascot when the visitor asked to save data", () => {
    expect(mascotLoadPlan({ ...DESKTOP, saveData: true })).toBe("skip");
    expect(mascotLoadPlan({ narrowScreen: true, saveData: true, effectiveType: "4g" })).toBe(
      "skip",
    );
  });

  it("skips the mascot on 2G connections", () => {
    expect(mascotLoadPlan({ ...DESKTOP, effectiveType: "2g" })).toBe("skip");
    expect(mascotLoadPlan({ ...DESKTOP, effectiveType: "slow-2g" })).toBe("skip");
  });
});

describe("companionModelUrl", () => {
  const models = { url: "/mascot/shiba.glb", compactUrl: "/mascot/shiba-1024.glb" };

  it("picks the 2048 px model for the full plan", () => {
    expect(companionModelUrl(models, "full")).toBe("/mascot/shiba.glb");
  });

  it("picks the 1024 px model for compact, and for skip (the garden still draws one)", () => {
    expect(companionModelUrl(models, "compact")).toBe("/mascot/shiba-1024.glb");
    expect(companionModelUrl(models, "skip")).toBe("/mascot/shiba-1024.glb");
  });
});
