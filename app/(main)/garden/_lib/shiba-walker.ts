import { Group, type Object3D } from "three";

import { createShibaRig } from "@/components/mascot/shiba-rig";
import { initialShiba, reactShiba, stepShiba, type ShibaState } from "@/lib/mascot/shiba-machine";
import { initialShibaWalk, stepShibaWalk, type ShibaWalkState } from "@/lib/mascot/shiba-walk";

/**
 * Height of the Shiba in the garden, logical px: a little taller than Pipo. Minh found the
 * first 80 too big and asked for 30% less.
 */
const SHIBA_HEIGHT = 56;
/** Walks just off the middle of the path so it does not sit inside Pipo. */
const SHIBA_LANE = -6;
/** The run clip slowed down reads as a happy trot at walking speed. */
const TROT_SPEED = 0.55;
/** Share of the turn toward where it walks; the rest faces the camera, like the pets. */
const WALK_TURN = 0.6;
const TURN_SPEED = 8;

export interface ShibaPlace {
  x: number;
  z: number;
  h: number;
  tangentX: number;
  tangentZ: number;
}

export interface ShibaWalker {
  root: Object3D;
  /** Distance along the path, for depth sorting with the trees. */
  distance: () => number;
  /** A tap: a happy tail wag. */
  greet: () => void;
  update: (dt: number, place: (distance: number) => ShibaPlace, gardenYaw: number) => void;
  dispose: () => void;
}

/**
 * The mascot Shiba strolling on the island. Returns null when the model cannot load, so the
 * garden still opens without it.
 */
export async function createShibaWalker(options: {
  pathLength: number;
  moving: boolean;
  random: () => number;
}): Promise<ShibaWalker | null> {
  const rig = await createShibaRig(SHIBA_HEIGHT, true).catch(() => null);
  if (!rig) return null;
  const { pathLength, moving, random } = options;

  const root = new Group();
  root.userData.shiba = true;
  root.add(rig.root);

  let walk: ShibaWalkState = initialShibaWalk(0.6, pathLength);
  let mood: ShibaState = initialShiba(random);
  let yaw = 0;

  return {
    root,
    distance: () => walk.distance,
    greet: () => {
      mood = reactShiba(mood, "greet", rig.durations);
    },
    update: (dt, place, gardenYaw) => {
      const reacting = mood.clip !== "idle";
      walk = stepShibaWalk(walk, dt, pathLength, random, reacting || !moving);
      // Fidgets only happen while sitting; a reaction always plays out to its end
      mood = stepShiba(mood, walk.rest > 0 || reacting ? dt : 0, rig.durations, random, !moving);
      const trotting = moving && !reacting && walk.rest === 0;
      rig.play(trotting ? "run" : mood.clip, trotting ? TROT_SPEED : 1);

      const at = place(walk.distance);
      // Step to the side of the path (perpendicular to it)
      root.position.set(at.x - at.tangentZ * SHIBA_LANE, at.h, at.z + at.tangentX * SHIBA_LANE);
      // Model faces +Z; facing the camera means undoing the island's turn
      const toCamera = -gardenYaw;
      const target = trotting
        ? toCamera +
          wrap(Math.atan2(at.tangentX * walk.direction, at.tangentZ * walk.direction) - toCamera) *
            WALK_TURN
        : toCamera;
      yaw += wrap(target - yaw) * Math.min(1, dt * TURN_SPEED);
      rig.turn.rotation.y = yaw;
      rig.update(moving ? dt : 0);
    },
    dispose: () => rig.dispose(),
  };
}

/** Angle in (-π, π]. */
function wrap(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}
