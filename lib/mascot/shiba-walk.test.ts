import { describe, expect, it } from "vitest";

import {
  initialShibaWalk,
  SHIBA_REST_SECONDS,
  SHIBA_WALK_SPEED,
  stepShibaWalk,
  type ShibaWalkState,
} from "./shiba-walk";

const never = () => 0.999;

describe("Shiba garden walk", () => {
  it("starts at a share of the path, clamped to the path", () => {
    expect(initialShibaWalk(0.5, 200).distance).toBe(100);
    expect(initialShibaWalk(-1, 200).distance).toBe(0);
    expect(initialShibaWalk(3, 200).distance).toBe(200);
  });

  it("trots along the path at its speed", () => {
    const state = stepShibaWalk(initialShibaWalk(0, 200), 1, 200, never);
    expect(state.distance).toBeCloseTo(SHIBA_WALK_SPEED, 5);
    expect(state.rest).toBe(0);
  });

  it("turns around at the end of the path and at the start", () => {
    const ahead: ShibaWalkState = { distance: 195, direction: 1, rest: 0 };
    const turned = stepShibaWalk(ahead, 1, 200, never);
    expect(turned.direction).toBe(-1);
    expect(turned.distance).toBeLessThanOrEqual(200);

    const behind: ShibaWalkState = { distance: 5, direction: -1, rest: 0 };
    const back = stepShibaWalk(behind, 1, 200, never);
    expect(back.direction).toBe(1);
    expect(back.distance).toBeGreaterThanOrEqual(0);
  });

  it("stops for a rest when the dice say so, then walks on after it", () => {
    let state = stepShibaWalk(initialShibaWalk(0.5, 200), 1, 200, () => 0);
    expect(state.rest).toBe(SHIBA_REST_SECONDS.min);
    const restingAt = state.distance;
    state = stepShibaWalk(state, SHIBA_REST_SECONDS.min - 0.5, 200, never);
    expect(state.distance).toBe(restingAt);
    state = stepShibaWalk(state, 1, 200, never);
    expect(state.rest).toBe(0);
    state = stepShibaWalk(state, 1, 200, never);
    expect(state.distance).not.toBe(restingAt);
  });

  it("walks at the speed of the companion it is given", () => {
    const start = initialShibaWalk(0.5, 200);
    expect(stepShibaWalk(start, 1, 200, never).distance).toBe(100 + SHIBA_WALK_SPEED);
    expect(stepShibaWalk(start, 1, 200, never, false, 12).distance).toBe(112);
  });

  it("stays put while paused or on an empty path", () => {
    const start = initialShibaWalk(0.5, 200);
    expect(stepShibaWalk(start, 1, 200, never, true)).toBe(start);
    expect(stepShibaWalk(start, 1, 0, never)).toBe(start);
  });
});
