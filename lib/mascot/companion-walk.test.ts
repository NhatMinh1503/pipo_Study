import { describe, expect, it } from "vitest";

import {
  initialWalk,
  REST_SECONDS,
  DEFAULT_WALK_SPEED,
  stepWalk,
  type WalkState,
} from "./companion-walk";

const never = () => 0.999;

describe("companion garden walk", () => {
  it("starts at a share of the path, clamped to the path", () => {
    expect(initialWalk(0.5, 200).distance).toBe(100);
    expect(initialWalk(-1, 200).distance).toBe(0);
    expect(initialWalk(3, 200).distance).toBe(200);
  });

  it("trots along the path at its speed", () => {
    const state = stepWalk(initialWalk(0, 200), 1, 200, never);
    expect(state.distance).toBeCloseTo(DEFAULT_WALK_SPEED, 5);
    expect(state.rest).toBe(0);
  });

  it("turns around at the end of the path and at the start", () => {
    const ahead: WalkState = { distance: 195, direction: 1, rest: 0 };
    const turned = stepWalk(ahead, 1, 200, never);
    expect(turned.direction).toBe(-1);
    expect(turned.distance).toBeLessThanOrEqual(200);

    const behind: WalkState = { distance: 5, direction: -1, rest: 0 };
    const back = stepWalk(behind, 1, 200, never);
    expect(back.direction).toBe(1);
    expect(back.distance).toBeGreaterThanOrEqual(0);
  });

  it("stops for a rest when the dice say so, then walks on after it", () => {
    let state = stepWalk(initialWalk(0.5, 200), 1, 200, () => 0);
    expect(state.rest).toBe(REST_SECONDS.min);
    const restingAt = state.distance;
    state = stepWalk(state, REST_SECONDS.min - 0.5, 200, never);
    expect(state.distance).toBe(restingAt);
    state = stepWalk(state, 1, 200, never);
    expect(state.rest).toBe(0);
    state = stepWalk(state, 1, 200, never);
    expect(state.distance).not.toBe(restingAt);
  });

  it("walks at the speed of the companion it is given", () => {
    const start = initialWalk(0.5, 200);
    expect(stepWalk(start, 1, 200, never).distance).toBe(100 + DEFAULT_WALK_SPEED);
    expect(stepWalk(start, 1, 200, never, false, 12).distance).toBe(112);
  });

  it("stays put while paused or on an empty path", () => {
    const start = initialWalk(0.5, 200);
    expect(stepWalk(start, 1, 200, never, true)).toBe(start);
    expect(stepWalk(start, 1, 0, never)).toBe(start);
  });
});
