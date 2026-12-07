import { Group, type Object3D } from "three";

import { createCompanionRig } from "@/components/mascot/companion-rig";
import type { RiggedCompanion } from "@/lib/mascot/companions";
import {
  initialMascot,
  reactMascot,
  stepMascot,
  type MascotMood,
} from "@/lib/mascot/mascot-machine";
import { initialWalk, stepWalk, type WalkState } from "@/lib/mascot/companion-walk";

/** Walks just off the middle of the path so it does not sit inside Pipo. */
const LANE = -6;
/** Share of the turn toward where it walks; the rest faces the camera, like the pets. */
const WALK_TURN = 0.6;
const TURN_SPEED = 8;

export interface WalkerPlace {
  x: number;
  z: number;
  h: number;
  tangentX: number;
  tangentZ: number;
}

export interface CompanionWalker {
  root: Object3D;
  /** Distance along the path, for depth sorting with the trees. */
  distance: () => number;
  /** A tap: a happy cheer (the Shiba wags its tail, the fox sits up). */
  greet: () => void;
  update: (dt: number, place: (distance: number) => WalkerPlace, gardenYaw: number) => void;
  dispose: () => void;
}

/**
 * The learner's rigged companion (the Shiba, the fox) strolling on the island at its own
 * height and pace. Returns null when the model cannot load, so the garden still opens
 * without it.
 */
export async function createCompanionWalker(
  companion: RiggedCompanion,
  options: { pathLength: number; moving: boolean; random: () => number },
): Promise<CompanionWalker | null> {
  const rig = await createCompanionRig(companion, companion.gardenHeight, true).catch(() => null);
  if (!rig) return null;
  const { pathLength, moving, random } = options;

  const root = new Group();
  root.userData.companion = true;
  root.add(rig.root);

  let walk: WalkState = initialWalk(0.6, pathLength);
  let mood: MascotMood = initialMascot(random);
  let yaw = 0;

  return {
    root,
    distance: () => walk.distance,
    greet: () => {
      mood = reactMascot(mood, "greet", rig.durations);
    },
    update: (dt, place, gardenYaw) => {
      const reacting = mood.move !== "idle";
      walk = stepWalk(walk, dt, pathLength, random, reacting || !moving, companion.walk.speed);
      // Fidgets only happen while sitting; a reaction always plays out to its end
      mood = stepMascot(mood, walk.rest > 0 || reacting ? dt : 0, rig.durations, random, !moving);
      const trotting = moving && !reacting && walk.rest === 0;
      if (trotting) rig.play("walk", companion.walk.timeScale);
      else rig.play(mood.move);

      const at = place(walk.distance);
      // Step to the side of the path (perpendicular to it)
      root.position.set(at.x - at.tangentZ * LANE, at.h, at.z + at.tangentX * LANE);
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
