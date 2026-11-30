/**
 * What the Shiba mascot is doing, without any drawing. The corner mascot and the garden both
 * read `clip` each frame and play that animation; app events (a graded sentence, a reward,
 * a saved word) and taps go through `reactShiba`. The four clips are the ones Minh picked in
 * Meshy: idle, tail wag, eat and run.
 */

export type ShibaClip = "idle" | "wag" | "eat" | "run";

/** Things that happen in the app that the mascot reacts to. */
export type ShibaEvent =
  "greet" | "correct" | "acceptable" | "incorrect" | "reward" | "flashcard" | "celebrate";

/** Speech bubble message key under `mascot.say.*`. */
export type ShibaLine = ShibaEvent;

export interface ShibaState {
  clip: ShibaClip;
  /** Seconds left of a one-shot clip; 0 while idling. */
  timer: number;
  /** Seconds spent idling since the last action, for the idle fidget. */
  idleFor: number;
  /** When the next idle fidget happens (seconds of idling). */
  fidgetAt: number;
  /** What the speech bubble says, or null when it is hidden. */
  line: ShibaLine | null;
  /** Seconds left with the bubble showing. */
  lineFor: number;
}

/** Length of one loop of each clip, seconds (read from the model when it loads). */
export type ShibaDurations = Record<ShibaClip, number>;

/** Used until the model has loaded and reported its real clip lengths. */
export const DEFAULT_DURATIONS: ShibaDurations = { idle: 3, wag: 1.2, eat: 2.5, run: 0.6 };

/** How many loops a reaction plays before going back to idle. */
const LOOPS: Record<Exclude<ShibaClip, "idle">, number> = { wag: 2, eat: 1, run: 3 };

/** Which clip each event plays; "incorrect" stays calm and only talks. */
const EVENT_CLIP: Record<ShibaEvent, ShibaClip> = {
  greet: "wag",
  correct: "wag",
  acceptable: "wag",
  incorrect: "idle",
  reward: "eat",
  flashcard: "eat",
  celebrate: "run",
};

/** Idle this long (seconds, picked at random in the range) before a small fidget. */
export const FIDGET_SECONDS = { min: 15, max: 30 } as const;
/** How long a speech bubble stays up, seconds. */
export const LINE_SECONDS = 3.5;

const between = (min: number, max: number, roll: number) => min + (max - min) * roll;

export function initialShiba(random: () => number): ShibaState {
  return {
    clip: "idle",
    timer: 0,
    idleFor: 0,
    fidgetAt: between(FIDGET_SECONDS.min, FIDGET_SECONDS.max, random()),
    line: null,
    lineFor: 0,
  };
}

/** Seconds a one-shot clip plays for (its loops × its length). */
export function clipSeconds(clip: ShibaClip, durations: ShibaDurations): number {
  if (clip === "idle") return 0;
  return LOOPS[clip] * Math.max(durations[clip], 0.1);
}

/**
 * Reacts to an app event: plays its clip and shows its line. A new event replaces whatever
 * reaction was running, so the mascot always answers the latest thing the learner did.
 */
export function reactShiba(
  state: ShibaState,
  event: ShibaEvent,
  durations: ShibaDurations,
): ShibaState {
  const clip = EVENT_CLIP[event];
  return {
    ...state,
    clip,
    timer: clipSeconds(clip, durations),
    idleFor: 0,
    line: event,
    lineFor: LINE_SECONDS,
  };
}

/**
 * Advances time. A reaction ends back in idle; a long idle turns into a small wag or a snack
 * (no speech) so the mascot never looks frozen. With reduced motion it only counts down the
 * bubble and stays idle.
 */
export function stepShiba(
  state: ShibaState,
  dt: number,
  durations: ShibaDurations,
  random: () => number,
  reducedMotion = false,
): ShibaState {
  const lineFor = Math.max(0, state.lineFor - dt);
  const line = lineFor > 0 ? state.line : null;

  if (reducedMotion) {
    return { ...state, clip: "idle", timer: 0, idleFor: 0, line, lineFor };
  }

  if (state.clip !== "idle") {
    const timer = state.timer - dt;
    if (timer > 0) return { ...state, timer, line, lineFor };
    return {
      ...state,
      clip: "idle",
      timer: 0,
      idleFor: 0,
      fidgetAt: between(FIDGET_SECONDS.min, FIDGET_SECONDS.max, random()),
      line,
      lineFor,
    };
  }

  const idleFor = state.idleFor + dt;
  if (idleFor < state.fidgetAt) return { ...state, idleFor, line, lineFor };
  const clip: ShibaClip = random() < 0.5 ? "wag" : "eat";
  return { ...state, clip, timer: clipSeconds(clip, durations), idleFor: 0, line, lineFor };
}
