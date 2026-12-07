/**
 * What the companion is doing, without any drawing. The corner mascot and the garden both
 * read `move` each frame and play that move; app events (a graded sentence, a reward, a saved
 * word) and taps go through `reactMascot`. Each companion plays its own clip for a move
 * (lib/mascot/companions.ts): the Shiba cheers with a tail wag, the fox by sitting up.
 */

/** Standing still, a happy reaction, a treat, and a dash (to celebrate). */
export type MascotMove = "idle" | "cheer" | "treat" | "run";

/** Things that happen in the app that the mascot reacts to. */
export type MascotEvent =
  "greet" | "correct" | "acceptable" | "incorrect" | "reward" | "flashcard" | "celebrate";

/** Speech bubble message key under `mascot.say.*`. */
export type MascotLine = MascotEvent;

export interface MascotMood {
  move: MascotMove;
  /** Seconds left of a one-shot move; 0 while idling. */
  timer: number;
  /** Seconds spent idling since the last action, for the idle fidget. */
  idleFor: number;
  /** When the next idle fidget happens (seconds of idling). */
  fidgetAt: number;
  /** What the speech bubble says, or null when it is hidden. */
  line: MascotLine | null;
  /** Seconds left with the bubble showing. */
  lineFor: number;
}

/** Length of one loop of each move, seconds (read from the model when it loads). */
export type MoveDurations = Record<MascotMove, number>;

/** Used until the model has loaded and reported its real move lengths. */
export const DEFAULT_DURATIONS: MoveDurations = { idle: 3, cheer: 1.2, treat: 2.5, run: 0.6 };

/** How many loops a reaction plays before going back to idle. */
const LOOPS: Record<Exclude<MascotMove, "idle">, number> = { cheer: 2, treat: 1, run: 3 };

/** Which move each event plays; "incorrect" stays calm and only talks. */
const EVENT_MOVE: Record<MascotEvent, MascotMove> = {
  greet: "cheer",
  correct: "cheer",
  acceptable: "cheer",
  incorrect: "idle",
  reward: "treat",
  flashcard: "treat",
  celebrate: "run",
};

/** Idle this long (seconds, picked at random in the range) before a small fidget. */
export const FIDGET_SECONDS = { min: 15, max: 30 } as const;
/** How long a speech bubble stays up, seconds. */
export const LINE_SECONDS = 3.5;

const between = (min: number, max: number, roll: number) => min + (max - min) * roll;

export function initialMascot(random: () => number): MascotMood {
  return {
    move: "idle",
    timer: 0,
    idleFor: 0,
    fidgetAt: between(FIDGET_SECONDS.min, FIDGET_SECONDS.max, random()),
    line: null,
    lineFor: 0,
  };
}

/** Seconds a one-shot move plays for (its loops × its length). */
export function moveSeconds(move: MascotMove, durations: MoveDurations): number {
  if (move === "idle") return 0;
  return LOOPS[move] * Math.max(durations[move], 0.1);
}

/**
 * Reacts to an app event: plays its move and shows its line. A new event replaces whatever
 * reaction was running, so the mascot always answers the latest thing the learner did.
 */
export function reactMascot(
  state: MascotMood,
  event: MascotEvent,
  durations: MoveDurations,
): MascotMood {
  const move = EVENT_MOVE[event];
  return {
    ...state,
    move,
    timer: moveSeconds(move, durations),
    idleFor: 0,
    line: event,
    lineFor: LINE_SECONDS,
  };
}

/**
 * Advances time. A reaction ends back in idle; a long idle turns into a small cheer or treat
 * (no speech) so the mascot never looks frozen. With reduced motion it only counts down the
 * bubble and stays idle.
 */
export function stepMascot(
  state: MascotMood,
  dt: number,
  durations: MoveDurations,
  random: () => number,
  reducedMotion = false,
): MascotMood {
  const lineFor = Math.max(0, state.lineFor - dt);
  const line = lineFor > 0 ? state.line : null;

  if (reducedMotion) {
    return { ...state, move: "idle", timer: 0, idleFor: 0, line, lineFor };
  }

  if (state.move !== "idle") {
    const timer = state.timer - dt;
    if (timer > 0) return { ...state, timer, line, lineFor };
    return {
      ...state,
      move: "idle",
      timer: 0,
      idleFor: 0,
      fidgetAt: between(FIDGET_SECONDS.min, FIDGET_SECONDS.max, random()),
      line,
      lineFor,
    };
  }

  const idleFor = state.idleFor + dt;
  if (idleFor < state.fidgetAt) return { ...state, idleFor, line, lineFor };
  const move: MascotMove = random() < 0.5 ? "cheer" : "treat";
  return { ...state, move, timer: moveSeconds(move, durations), idleFor: 0, line, lineFor };
}
