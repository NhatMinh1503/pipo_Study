/**
 * How the Shiba strolls along the garden path: trots both ways, turns at either end, and
 * stops now and then to sit still (where the idle fidgets and reactions play). Pure logic;
 * the garden renderer reads `distance`, `direction` and `resting` each frame.
 */

export interface ShibaWalkState {
  /** Distance along the path, logical px. */
  distance: number;
  direction: 1 | -1;
  /** Seconds left of the current rest; 0 while walking. */
  rest: number;
}

/**
 * Trotting speed along the path, logical px per second. Scaled with the Shiba's size so its
 * paws keep pace with the ground (shorter legs, shorter strides).
 */
export const SHIBA_WALK_SPEED = 10;
/** Chance per second that the Shiba stops for a rest, and how long it rests. */
export const SHIBA_REST_CHANCE = 0.1;
export const SHIBA_REST_SECONDS = { min: 3, max: 7 } as const;

const between = (min: number, max: number, roll: number) => min + (max - min) * roll;

export function initialShibaWalk(start: number, pathLength: number): ShibaWalkState {
  return { distance: Math.min(Math.max(start, 0), 1) * pathLength, direction: 1, rest: 0 };
}

/**
 * Advances the walk. `paused` holds the walker in place (while it reacts to a tap, or under
 * reduced motion) without using up its rest. Each companion walks at its own `speed` so its
 * paws keep pace with the ground.
 */
export function stepShibaWalk(
  state: ShibaWalkState,
  dt: number,
  pathLength: number,
  random: () => number,
  paused = false,
  speed = SHIBA_WALK_SPEED,
): ShibaWalkState {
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
    random() < dt * SHIBA_REST_CHANCE
      ? between(SHIBA_REST_SECONDS.min, SHIBA_REST_SECONDS.max, random())
      : 0;
  return { distance, direction, rest };
}
