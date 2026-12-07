import { describe, expect, it } from "vitest";

import {
  moveSeconds,
  DEFAULT_DURATIONS,
  FIDGET_SECONDS,
  initialMascot,
  LINE_SECONDS,
  reactMascot,
  stepMascot,
  type MoveDurations,
} from "./mascot-machine";

const durations: MoveDurations = { idle: 4, cheer: 1, treat: 2, run: 0.5 };

/** A random source that returns the given values in order, then repeats the last one. */
const sequence = (...values: number[]) => {
  let index = 0;
  return () => values[Math.min(index++, values.length - 1)] ?? 0;
};

describe("mascot state machine", () => {
  it("starts idle with no speech and a fidget scheduled in range", () => {
    const state = initialMascot(sequence(0));
    expect(state.move).toBe("idle");
    expect(state.line).toBeNull();
    expect(state.fidgetAt).toBe(FIDGET_SECONDS.min);
    expect(initialMascot(sequence(1)).fidgetAt).toBe(FIDGET_SECONDS.max);
  });

  it("wags and talks when greeted, then goes back to idle after two loops", () => {
    let state = reactMascot(initialMascot(sequence(0.5)), "greet", durations);
    expect(state.move).toBe("cheer");
    expect(state.line).toBe("greet");
    expect(state.timer).toBe(2);

    state = stepMascot(state, 1.5, durations, sequence(0.5));
    expect(state.move).toBe("cheer");
    state = stepMascot(state, 0.6, durations, sequence(0.5));
    expect(state.move).toBe("idle");
    expect(state.idleFor).toBe(0);
  });

  it("maps each app event to its clip", () => {
    const start = initialMascot(sequence(0.5));
    expect(reactMascot(start, "correct", durations).move).toBe("cheer");
    expect(reactMascot(start, "acceptable", durations).move).toBe("cheer");
    expect(reactMascot(start, "reward", durations).move).toBe("treat");
    expect(reactMascot(start, "flashcard", durations).move).toBe("treat");
    expect(reactMascot(start, "celebrate", durations).move).toBe("run");
  });

  it("stays calm on a wrong answer but still shows its line", () => {
    const state = reactMascot(initialMascot(sequence(0.5)), "incorrect", durations);
    expect(state.move).toBe("idle");
    expect(state.timer).toBe(0);
    expect(state.line).toBe("incorrect");
  });

  it("replaces a running reaction with the latest event", () => {
    let state = reactMascot(initialMascot(sequence(0.5)), "celebrate", durations);
    state = stepMascot(state, 0.2, durations, sequence(0.5));
    state = reactMascot(state, "reward", durations);
    expect(state.move).toBe("treat");
    expect(state.timer).toBe(2);
    expect(state.line).toBe("reward");
  });

  it("hides the speech bubble after a few seconds", () => {
    let state = reactMascot(initialMascot(sequence(0.5)), "incorrect", durations);
    state = stepMascot(state, LINE_SECONDS - 0.1, durations, sequence(0.5));
    expect(state.line).toBe("incorrect");
    state = stepMascot(state, 0.2, durations, sequence(0.5));
    expect(state.line).toBeNull();
  });

  it("fidgets with a wag or a snack after idling long enough, without speaking", () => {
    let state = initialMascot(sequence(0));
    state = stepMascot(state, FIDGET_SECONDS.min - 1, durations, sequence(0.2));
    expect(state.move).toBe("idle");
    state = stepMascot(state, 1, durations, sequence(0.2));
    expect(state.move).toBe("cheer");
    expect(state.line).toBeNull();

    const snack = stepMascot(
      { ...initialMascot(sequence(0)), idleFor: FIDGET_SECONDS.min },
      0.1,
      durations,
      sequence(0.8),
    );
    expect(snack.move).toBe("treat");
  });

  it("stays idle under reduced motion, still counting the bubble down", () => {
    let state = reactMascot(initialMascot(sequence(0.5)), "celebrate", durations);
    state = stepMascot(state, 0.1, durations, sequence(0.5), true);
    expect(state.move).toBe("idle");
    expect(state.line).toBe("celebrate");
    state = stepMascot({ ...state, idleFor: 999 }, LINE_SECONDS, durations, sequence(0.1), true);
    expect(state.move).toBe("idle");
    expect(state.line).toBeNull();
  });

  it("never plays a zero-length reaction even if a clip reports no duration", () => {
    expect(moveSeconds("cheer", { ...DEFAULT_DURATIONS, cheer: 0 })).toBeGreaterThan(0);
    expect(moveSeconds("idle", DEFAULT_DURATIONS)).toBe(0);
  });
});
