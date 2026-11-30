import { describe, expect, it } from "vitest";

import {
  clipSeconds,
  DEFAULT_DURATIONS,
  FIDGET_SECONDS,
  initialShiba,
  LINE_SECONDS,
  reactShiba,
  stepShiba,
  type ShibaDurations,
} from "./shiba-machine";

const durations: ShibaDurations = { idle: 4, wag: 1, eat: 2, run: 0.5 };

/** A random source that returns the given values in order, then repeats the last one. */
const sequence = (...values: number[]) => {
  let index = 0;
  return () => values[Math.min(index++, values.length - 1)] ?? 0;
};

describe("Shiba mascot state machine", () => {
  it("starts idle with no speech and a fidget scheduled in range", () => {
    const state = initialShiba(sequence(0));
    expect(state.clip).toBe("idle");
    expect(state.line).toBeNull();
    expect(state.fidgetAt).toBe(FIDGET_SECONDS.min);
    expect(initialShiba(sequence(1)).fidgetAt).toBe(FIDGET_SECONDS.max);
  });

  it("wags and talks when greeted, then goes back to idle after two loops", () => {
    let state = reactShiba(initialShiba(sequence(0.5)), "greet", durations);
    expect(state.clip).toBe("wag");
    expect(state.line).toBe("greet");
    expect(state.timer).toBe(2);

    state = stepShiba(state, 1.5, durations, sequence(0.5));
    expect(state.clip).toBe("wag");
    state = stepShiba(state, 0.6, durations, sequence(0.5));
    expect(state.clip).toBe("idle");
    expect(state.idleFor).toBe(0);
  });

  it("maps each app event to its clip", () => {
    const start = initialShiba(sequence(0.5));
    expect(reactShiba(start, "correct", durations).clip).toBe("wag");
    expect(reactShiba(start, "acceptable", durations).clip).toBe("wag");
    expect(reactShiba(start, "reward", durations).clip).toBe("eat");
    expect(reactShiba(start, "flashcard", durations).clip).toBe("eat");
    expect(reactShiba(start, "celebrate", durations).clip).toBe("run");
  });

  it("stays calm on a wrong answer but still shows its line", () => {
    const state = reactShiba(initialShiba(sequence(0.5)), "incorrect", durations);
    expect(state.clip).toBe("idle");
    expect(state.timer).toBe(0);
    expect(state.line).toBe("incorrect");
  });

  it("replaces a running reaction with the latest event", () => {
    let state = reactShiba(initialShiba(sequence(0.5)), "celebrate", durations);
    state = stepShiba(state, 0.2, durations, sequence(0.5));
    state = reactShiba(state, "reward", durations);
    expect(state.clip).toBe("eat");
    expect(state.timer).toBe(2);
    expect(state.line).toBe("reward");
  });

  it("hides the speech bubble after a few seconds", () => {
    let state = reactShiba(initialShiba(sequence(0.5)), "incorrect", durations);
    state = stepShiba(state, LINE_SECONDS - 0.1, durations, sequence(0.5));
    expect(state.line).toBe("incorrect");
    state = stepShiba(state, 0.2, durations, sequence(0.5));
    expect(state.line).toBeNull();
  });

  it("fidgets with a wag or a snack after idling long enough, without speaking", () => {
    let state = initialShiba(sequence(0));
    state = stepShiba(state, FIDGET_SECONDS.min - 1, durations, sequence(0.2));
    expect(state.clip).toBe("idle");
    state = stepShiba(state, 1, durations, sequence(0.2));
    expect(state.clip).toBe("wag");
    expect(state.line).toBeNull();

    const snack = stepShiba(
      { ...initialShiba(sequence(0)), idleFor: FIDGET_SECONDS.min },
      0.1,
      durations,
      sequence(0.8),
    );
    expect(snack.clip).toBe("eat");
  });

  it("stays idle under reduced motion, still counting the bubble down", () => {
    let state = reactShiba(initialShiba(sequence(0.5)), "celebrate", durations);
    state = stepShiba(state, 0.1, durations, sequence(0.5), true);
    expect(state.clip).toBe("idle");
    expect(state.line).toBe("celebrate");
    state = stepShiba({ ...state, idleFor: 999 }, LINE_SECONDS, durations, sequence(0.1), true);
    expect(state.clip).toBe("idle");
    expect(state.line).toBeNull();
  });

  it("never plays a zero-length reaction even if a clip reports no duration", () => {
    expect(clipSeconds("wag", { ...DEFAULT_DURATIONS, wag: 0 })).toBeGreaterThan(0);
    expect(clipSeconds("idle", DEFAULT_DURATIONS)).toBe(0);
  });
});
