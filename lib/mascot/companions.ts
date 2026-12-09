import { assetPath } from "@/lib/assets/asset-url";
import type { PetId } from "@/lib/garden/pets";

import type { MascotMove } from "./mascot-machine";

/**
 * The learner's one companion pet, shown in the corner of every page and in the garden
 * (companion-pet spec §3). "shiba" is the free default, stored as null in
 * profiles.companion_pet; the others are shop item ids.
 */
export const COMPANION_IDS = ["shiba", "pet-fox", "pet-slime-sakura", "pet-slime-cloud"] as const;
export type CompanionId = (typeof COMPANION_IDS)[number];
/** Companions bought in the shop (everyone has the Shiba). */
export type CompanionItemId = Exclude<CompanionId, "shiba">;

/**
 * A rigged animal. The mascot machine plays four moves (idle, cheer, treat, run); `clips`
 * says which clip of this model plays each move.
 */
export interface RiggedCompanion {
  kind: "rigged";
  /** Model under public/mascot (2048 px textures), clips renamed when it was optimised. */
  url: string;
  /**
   * Same model with 1024 px textures, for phones and slow networks (lib/mascot/load-plan.ts).
   * After replacing a full model, rebuild it (a test compares clips and skeleton):
   *   npx @gltf-transform/cli@4 resize public/mascot/<id>.glb /tmp/<id>.glb --width 1024 --height 1024
   *   npx @gltf-transform/cli@4 meshopt /tmp/<id>.glb public/mascot/<id>-1024.glb
   */
  compactUrl: string;
  clips: Record<MascotMove, string>;
  /** How it moves along the garden path: clip, clip speed and ground speed (px/s). */
  walk: { clip: string; timeScale: number; speed: number };
  /** Height in the garden, logical px. */
  gardenHeight: number;
  /** Size in the corner box next to the Shiba (1), so the animals look alike in size. */
  cornerScale: number;
}

/** A clay slime: no skeleton, so the corner moves it by code; the garden uses its pet behaviour. */
export interface SlimeCompanion {
  kind: "slime";
  pet: PetId;
}

export type Companion = RiggedCompanion | SlimeCompanion;

/** Each companion and how it acts (spec §3.3 event table). */
export const COMPANIONS: Record<CompanionId, Companion> = {
  shiba: {
    kind: "rigged",
    url: assetPath("/mascot/shiba.glb"),
    compactUrl: assetPath("/mascot/shiba-1024.glb"),
    clips: { idle: "idle", cheer: "wag", treat: "eat", run: "run" },
    // The run clip slowed down reads as a happy trot at walking speed
    walk: { clip: "run", timeScale: 0.55, speed: 10 },
    gardenHeight: 56,
    cornerScale: 1,
  },
  // Sits up when happy, stretches for a treat; walks instead of trotting
  "pet-fox": {
    kind: "rigged",
    url: assetPath("/mascot/fox.glb"),
    compactUrl: assetPath("/mascot/fox-1024.glb"),
    clips: { idle: "idle", cheer: "sit", treat: "stretch", run: "run" },
    walk: { clip: "walk", timeScale: 1, speed: 13 },
    // Slimmer than the Shiba, so a little taller in the garden to look the same size. In
    // the corner its head leans toward the camera and the ear tips poked out of the box
    // at full size (Minh, 2026-12-07), so it is drawn a touch smaller there
    gardenHeight: 68,
    cornerScale: 0.96,
  },
  "pet-slime-sakura": { kind: "slime", pet: "pet-slime-sakura" },
  "pet-slime-cloud": { kind: "slime", pet: "pet-slime-cloud" },
};

export function isCompanionId(value: string): value is CompanionId {
  return COMPANION_IDS.some((id) => id === value);
}

/**
 * The companion for a stored profiles.companion_pet. Anything this build cannot draw (null,
 * a pet without a 3D model, an unknown id) falls back to the Shiba.
 */
export function companionFor(stored: string | null | undefined): CompanionId {
  return stored && stored !== "shiba" && isCompanionId(stored) ? stored : "shiba";
}

/** What goes back into profiles.companion_pet: null for the Shiba. */
export function storedCompanion(id: CompanionId): CompanionItemId | null {
  return id === "shiba" ? null : id;
}

/** A companion the learner can choose, or an owned pet with no 3D model yet ("coming soon"). */
export type CompanionOption =
  { id: CompanionId; available: true } | { id: PetId; available: false };

/**
 * The picker (spec §7): the Shiba, then every pet the learner owns in catalog order. Owned
 * pets without a model (the peach and water spirits) are listed but cannot be chosen.
 */
export function companionOptions(
  ownedItemIds: Iterable<string>,
  petIds: readonly PetId[],
): CompanionOption[] {
  const owned = new Set(ownedItemIds);
  const ready: CompanionOption[] = COMPANION_IDS.filter(
    (id) => id === "shiba" || owned.has(id),
  ).map((id) => ({ id, available: true as const }));
  const soon: CompanionOption[] = petIds
    .filter((id) => owned.has(id) && !isCompanionId(id))
    .map((id) => ({ id, available: false as const }));
  return [...ready, ...soon];
}
