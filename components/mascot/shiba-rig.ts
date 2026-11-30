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

import { DEFAULT_DURATIONS, type ShibaClip, type ShibaDurations } from "@/lib/mascot/shiba-machine";

/**
 * The fat Shiba, rigged in Meshy with its quadruped skeleton. Meshy names the four clips in
 * pinyin (dog_dog_over, dog_yaoweiba, dog_chigouliang, dog_run); they were renamed to idle /
 * wag / eat / run when the file was optimised with gltf-transform (2048 px WebP textures kept
 * so the fur stays sharp, meshopt geometry: 13.3 MB → 2.2 MB). The corner mascot and the
 * garden load the same file, so the browser downloads it once.
 */
export const SHIBA_URL = "/mascot/shiba.glb";

const CLIPS: readonly ShibaClip[] = ["idle", "wag", "eat", "run"];
/** Seconds to blend from one clip into the next so changes never snap. */
const FADE_SECONDS = 0.3;

let shared: Promise<GLTF> | null = null;

/** Loads the GLB once per page; every rig is a skinned copy of it. */
function loadShiba(): Promise<GLTF> {
  if (!shared) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    shared = loader.loadAsync(SHIBA_URL).catch((error: unknown) => {
      // Let a later mount try again instead of caching the failure
      shared = null;
      throw error;
    });
  }
  return shared;
}

export interface ShibaRig {
  /** Stands on the origin, `height` units tall, facing +Z. */
  root: Group;
  /** Turn this to face the Shiba somewhere (radians around Y). */
  turn: Group;
  durations: ShibaDurations;
  /** Blends into a clip; calling it with the clip already playing does nothing. */
  play: (clip: ShibaClip, timeScale?: number) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

const prepared = new WeakSet<Object3D>();

/**
 * Meshy packs the UV islands edge to edge, so the smaller mipmap levels bleed the gaps into
 * thin light cracks across the face once the dog is drawn small. Sampling the full texture
 * (no mipmaps) keeps the seams invisible. Meshy also marks the material fully metallic,
 * which only looks right with a reflection map; the clay-like fur reads better as matte.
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

function findClip(clips: readonly AnimationClip[], name: ShibaClip): AnimationClip | undefined {
  return clips.find((clip) => clip.name === name);
}

/** A new animated copy of the Shiba, scaled to `height` units. */
export async function createShibaRig(height: number, shadows = false): Promise<ShibaRig> {
  const gltf = await loadShiba();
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
  const actions = new Map<ShibaClip, AnimationAction>();
  const durations: ShibaDurations = { ...DEFAULT_DURATIONS };
  for (const name of CLIPS) {
    const clip = findClip(gltf.animations, name);
    if (!clip) continue;
    const action = mixer.clipAction(clip);
    action.setLoop(LoopRepeat, Infinity);
    actions.set(name, action);
    durations[name] = clip.duration;
  }

  // Measure the dog standing in its idle pose, not the rig's bind pose: the clips move the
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
  let currentName: ShibaClip | null = current ? "idle" : null;
  const play = (clip: ShibaClip, timeScale = 1) => {
    const next = actions.get(clip) ?? actions.get("idle");
    if (!next) return;
    next.timeScale = timeScale;
    if (clip === currentName) return;
    next.reset().play();
    if (current && current !== next) current.crossFadeTo(next, FADE_SECONDS, false);
    current = next;
    currentName = clip;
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
