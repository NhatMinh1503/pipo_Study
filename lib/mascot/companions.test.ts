import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { PET_IDS } from "@/lib/garden/pets";

import {
  COMPANION_IDS,
  COMPANIONS,
  companionFor,
  companionOptions,
  storedCompanion,
  type RiggedCompanion,
} from "./companions";
import { DEFAULT_DURATIONS, initialMascot, reactMascot, type MascotEvent } from "./mascot-machine";

/** The clip a rigged companion plays for an app event. */
function clipForEvent(companion: RiggedCompanion, event: MascotEvent): string {
  const move = reactMascot(
    initialMascot(() => 0),
    event,
    DEFAULT_DURATIONS,
  ).move;
  return companion.clips[move];
}

const rigged = (id: (typeof COMPANION_IDS)[number]): RiggedCompanion => {
  const companion = COMPANIONS[id];
  if (companion.kind !== "rigged") throw new Error(`${id} is not rigged`);
  return companion;
};

describe("companion pets", () => {
  // companion-pet spec §12.3 test case #1 (table §3.3)
  it.each([
    ["shiba", "wag", "eat", "run"],
    ["pet-fox", "sit", "stretch", "run"],
  ] as const)(
    "%s cheers with %s, takes a treat with %s, celebrates with %s",
    (id, cheer, treat, party) => {
      const companion = rigged(id);
      for (const event of ["greet", "correct", "acceptable"] as const) {
        expect(clipForEvent(companion, event)).toBe(cheer);
      }
      expect(clipForEvent(companion, "reward")).toBe(treat);
      expect(clipForEvent(companion, "flashcard")).toBe(treat);
      expect(clipForEvent(companion, "celebrate")).toBe(party);
      // A wrong answer only gets a kind word, no move
      expect(clipForEvent(companion, "incorrect")).toBe("idle");
    },
  );

  it("trots the Shiba and walks the fox along the garden path", () => {
    expect(rigged("shiba").walk.clip).toBe("run");
    expect(rigged("pet-fox").walk.clip).toBe("walk");
  });

  it("falls back to the Shiba for an empty, unknown or not-yet-drawn pet", () => {
    expect(companionFor(null)).toBe("shiba");
    expect(companionFor(undefined)).toBe("shiba");
    expect(companionFor("")).toBe("shiba");
    expect(companionFor("pet-slime-water")).toBe("shiba");
    expect(companionFor("pet-slime-moss")).toBe("shiba");
    expect(companionFor("pet-fox")).toBe("pet-fox");
    expect(companionFor("pet-slime-cloud")).toBe("pet-slime-cloud");
  });

  it("stores the Shiba as null and the others as their shop id", () => {
    expect(storedCompanion("shiba")).toBeNull();
    expect(storedCompanion("pet-fox")).toBe("pet-fox");
  });

  // companion-pet spec §12.3 test case #3
  it("offers the Shiba, the owned pets that have a model, then owned pets still to come", () => {
    expect(companionOptions([], PET_IDS)).toEqual([{ id: "shiba", available: true }]);
    expect(
      companionOptions(
        ["theme-sakura", "pet-slime-water", "pet-slime-cloud", "deco-slime", "pet-fox"],
        PET_IDS,
      ),
    ).toEqual([
      { id: "shiba", available: true },
      { id: "pet-fox", available: true },
      { id: "pet-slime-cloud", available: true },
      { id: "deco-slime", available: false },
      { id: "pet-slime-water", available: false },
    ]);
  });

  it("ships a model for every rigged companion", () => {
    for (const id of COMPANION_IDS) {
      const companion = COMPANIONS[id];
      if (companion.kind !== "rigged") continue;
      expect(existsSync(join(process.cwd(), "public", companion.url)), id).toBe(true);
    }
  });
});
