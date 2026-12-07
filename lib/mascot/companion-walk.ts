/**
 * How a rigged companion strolls along the garden path: walks both ways, turns at either end,
 * and stops now and then to stand still (where the idle fidgets and reactions play). Pure
 * logic; the garden walker reads `distance`, `direction` and `rest` each frame.
 */

export interface WalkState {
  /** Distance along the path, logical px. */
  distance: number;
  direction: 1 | -1;
  /** Seconds left of the current rest; 0 while walking. */
  rest: number;
}

/**
 * Walking speed along the path, logical px per second, when the companion does not set its
 * own (the Shiba's trot: short legs, short strides).
 */
export const DEFAULT_WALK_SPEED = 10;
/** Chance per second that the companion stops for a rest, and how long it rests. */
export const REST_CHANCE = 0.1;
export const REST_SECONDS = { min: 3, max: 7 } as const;

const between = (min: number, max: number, roll: number) => min + (max - min) * roll;

export function initialWalk(start: number, pathLength: number): WalkState {
  return { distance: Math.min(Math.max(start, 0), 1) * pathLength, direction: 1, rest: 0 };
}

/**
 * Advances the walk. `paused` holds the walker in place (while it reacts to a tap, or under
 * reduced motion) without using up its rest. Each companion walks at its own `speed` so its
 * paws keep pace with the ground.
 */
export function stepWalk(
  state: WalkState,
  dt: number,
  pathLength: number,
  random: () => number,
  paused = false,
  speed = DEFAULT_WALK_SPEED,
): WalkState {
  if (paused || pathLength <= 0) return state;
  if (state.rest > 0) return { ...state, rest: Math.max(0, state.rest - dt) };

  let direction = state.direction;
  let distance = state.distance + speed * dt * direction;
  if (distance >= pathLength) {
    distance = Math.max(0, pathLength - (distance - pathLength));
    direction = -1;
  } else if (distance <= 0) {
    distance = Math.min(pathLength, -distance);
    direction = 1;
  }
  const rest =
    random() < dt * REST_CHANCE ? between(REST_SECONDS.min, REST_SECONDS.max, random()) : 0;
  return { distance, direction, rest };
}
