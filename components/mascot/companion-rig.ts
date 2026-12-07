import type { AnimationAction, AnimationClip } from "three";
import {
  AnimationMixer,
  Box3,
  Group,
  LinearFilter,
  LoopRepeat,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Vector3,
} from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

import type { RiggedCompanion } from "@/lib/mascot/companions";
import {
  DEFAULT_DURATIONS,
  type MascotMove,
  type MoveDurations,
} from "@/lib/mascot/mascot-machine";

/**
 * A rigged companion (the Shiba, the fox), made in Meshy with its quadruped skeleton. Meshy
 * names clips in pinyin (dog_yaoweiba, fox_mon_xiaohuli_01_sit…); they were renamed when each
 * file was optimised with gltf-transform (2048 px WebP textures kept so the fur stays sharp,
 * meshopt geometry). The corner mascot and the garden load the same file, so the browser
 * downloads it once.
 */

/** The mascot machine's four moves, plus walking along the garden path. */
export type RigMove = MascotMove | "walk";

const MOVES: readonly MascotMove[] = ["idle", "cheer", "treat", "run"];
/** Seconds to blend from one clip into the next so changes never snap. */
const FADE_SECONDS = 0.3;

const shared = new Map<string, Promise<GLTF>>();

/** Loads each GLB once per page; every rig is a skinned copy of it. */
function loadModel(url: string): Promise<GLTF> {
  let loading = shared.get(url);
  if (!loading) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loading = loader.loadAsync(url).catch((error: unknown) => {
      // Let a later mount try again instead of caching the failure
      shared.delete(url);
      throw error;
    });
    shared.set(url, loading);
  }
  return loading;
}

export interface CompanionRig {
  /** Stands on the origin, `height` units tall, facing +Z. */
  root: Group;
  /** Turn this to face the companion somewhere (radians around Y). */
  turn: Group;
  /** Length of one loop of each move's clip, seconds. */
  durations: MoveDurations;
  /** Blends into a move; calling it with the move already playing does nothing. */
  play: (move: RigMove, timeScale?: number) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

const prepared = new WeakSet<Object3D>();

/**
 * Meshy packs the UV islands edge to edge, so the smaller mipmap levels bleed the gaps into
 * thin light cracks once the animal is drawn small (the Shiba's face, the fox's neck).
 * Sampling the full texture (no mipmaps) keeps the seams invisible. Meshy also marks the
 * material fully metallic, which only looks right with a reflection map; the clay-like fur
 * reads better as matte.
 */
function prepareMaterials(scene: Object3D): void {
  if (prepared.has(scene)) return;
  prepared.add(scene);
  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      if (!(material instanceof MeshStandardMaterial)) continue;
      material.metalness = 0;
      for (const texture of [material.map, material.normalMap, material.roughnessMap]) {
        if (!texture) continue;
        texture.generateMipmaps = false;
        texture.minFilter = LinearFilter;
        texture.needsUpdate = true;
      }
    }
  });
}

function findClip(clips: readonly AnimationClip[], name: string): AnimationClip | undefined {
  return clips.find((clip) => clip.name === name);
}

/** A new animated copy of a companion, scaled to `height` units. */
export async function createCompanionRig(
  companion: RiggedCompanion,
  height: number,
  shadows = false,
): Promise<CompanionRig> {
  const gltf = await loadModel(companion.url);
  const model: Object3D = cloneSkinned(gltf.scene);
  model.traverse((node) => {
    if (node instanceof Mesh) {
      // Skinned bounds follow the bind pose, so an animated pose could be culled wrongly
      node.frustumCulled = false;
      node.castShadow = shadows;
      node.receiveShadow = false;
    }
  });
  prepareMaterials(gltf.scene);

  const mixer = new AnimationMixer(model);
  const actions = new Map<RigMove, AnimationAction>();
  const durations: MoveDurations = { ...DEFAULT_DURATIONS };
  const add = (move: RigMove, name: string) => {
    const clip = findClip(gltf.animations, name);
    if (!clip) return;
    const action = mixer.clipAction(clip);
    action.setLoop(LoopRepeat, Infinity);
    actions.set(move, action);
    if (move !== "walk") durations[move] = clip.duration;
  };
  for (const move of MOVES) add(move, companion.clips[move]);
  add("walk", companion.walk.clip);

  // Measure the animal standing in its idle pose, not the rig's bind pose: the clips move the
  // root down and back a fair way, so a bind-pose box would frame it off-centre
  actions.get("idle")?.play();
  mixer.update(0);
  model.updateMatrixWorld(true);
  const box = new Box3().setFromObject(model, true);
  const size = box.getSize(new Vector3());
  const scale = height / (size.y || 1);
  const fit = new Group();
  fit.scale.setScalar(scale);
  fit.position.set(
    (-(box.min.x + box.max.x) / 2) * scale,
    -box.min.y * scale,
    (-(box.min.z + box.max.z) / 2) * scale,
  );
  fit.add(model);
  const turn = new Group();
  turn.add(fit);
  const root = new Group();
  root.add(turn);

  let current: AnimationAction | null = actions.get("idle") ?? null;
  let currentMove: RigMove | null = current ? "idle" : null;
  const play = (move: RigMove, timeScale = 1) => {
    const next = actions.get(move) ?? actions.get("idle");
    if (!next) return;
    next.timeScale = timeScale;
    if (move === currentMove) return;
    // Two moves may share a clip (the Shiba trots with its run clip): keep it running
    if (next !== current) {
      next.reset().play();
      if (current) current.crossFadeTo(next, FADE_SECONDS, false);
    }
    current = next;
    currentMove = move;
  };
  return {
    root,
    turn,
    durations,
    play,
    update: (dt) => mixer.update(dt),
    dispose: () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
      // Geometry, materials and textures belong to the shared GLB and stay loaded
      root.removeFromParent();
    },
  };
}
