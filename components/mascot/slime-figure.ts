import { Box3, Group, Mesh, MeshStandardMaterial, type Object3D, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

import { modelUrl, petModelId } from "@/lib/garden/models";
import { PETS } from "@/lib/garden/pets";
import type { SlimeCompanion } from "@/lib/mascot/companions";
import type { MoveDurations } from "@/lib/mascot/mascot-machine";

import type { CompanionRig, RigMove } from "./companion-rig";

/**
 * A clay slime in the corner. Slimes have no skeleton, so each move of the mascot machine is
 * drawn by code (companion-pet spec §3.3): a soft bounce or hover while idle, one hop when
 * happy, a squashy spin for a treat, a high jump with a twirl to celebrate.
 */

/** Loop length of each move, seconds; the machine reads these like a model's clips. */
const DURATIONS: MoveDurations = { idle: 2.4, cheer: 0.6, treat: 1.2, run: 0.8 };

/** Heights as a share of the slime's own height. */
const HOP = 0.28;
const JUMP = 0.55;
const BREATH = 0.03;
const HOVER = 0.06;

/** 0 → 1 → 0 over one loop, like a ball thrown up and caught. */
const arc = (phase: number) => Math.sin(phase * Math.PI);

/** A static clay pet that moves like a mascot, `height` units tall. */
export async function createSlimeFigure(
  companion: SlimeCompanion,
  height: number,
): Promise<CompanionRig> {
  const modelId = petModelId(companion.pet);
  if (!modelId) throw new Error(`No model for ${companion.pet}`);
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(modelUrl(modelId));
  const model: Object3D = gltf.scene;
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    // Clay reads as matte; Meshy marks some materials metallic
    for (const material of materials)
      if (material instanceof MeshStandardMaterial) material.metalness = 0;
  });

  const box = new Box3().setFromObject(model);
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
  // Squash and stretch from the feet, so the slime stays on the ground
  const body = new Group();
  body.add(fit);
  const turn = new Group();
  turn.add(body);
  const root = new Group();
  root.add(turn);

  const floats = PETS[companion.pet].motion === "float";
  let move: RigMove = "idle";
  let time = 0;
  let speed = 1;

  const pose = () => {
    const loop = DURATIONS[move === "walk" ? "cheer" : move];
    const phase = (time % loop) / loop;
    let lift = 0;
    let squash = 0;
    let spin = 0;
    if (move === "idle") {
      // Floating pets bob in the air; the others breathe on the spot
      lift = floats ? HOVER * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2)) : 0;
      squash = floats ? 0 : BREATH * Math.sin(phase * Math.PI * 2);
    } else if (move === "cheer" || move === "walk") {
      lift = HOP * arc(phase);
      // Crouch before take-off and after landing
      squash = phase < 0.15 || phase > 0.85 ? 0.12 : -0.06;
    } else if (move === "treat") {
      spin = phase * Math.PI * 2;
      squash = 0.1 * Math.sin(phase * Math.PI * 4);
    } else {
      lift = JUMP * arc(phase);
      spin = phase * Math.PI * 2;
      squash = phase < 0.1 ? 0.15 : -0.08;
    }
    body.position.y = (lift + (floats && move !== "idle" ? HOVER : 0)) * height;
    body.scale.set(1 + squash, 1 - squash, 1 + squash);
    body.rotation.y = spin;
  };
  pose();

  return {
    root,
    turn,
    durations: { ...DURATIONS },
    play: (next, timeScale = 1) => {
      speed = timeScale;
      if (next === move) return;
      move = next;
      time = 0;
    },
    update: (dt) => {
      time += dt * speed;
      pose();
    },
    dispose: () => {
      root.removeFromParent();
      model.traverse((node) => {
        if (!(node instanceof Mesh)) return;
        node.geometry.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        for (const material of materials) {
          if (material instanceof MeshStandardMaterial) {
            material.map?.dispose();
            material.normalMap?.dispose();
          }
          material.dispose();
        }
      });
    },
  };
}
