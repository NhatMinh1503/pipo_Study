"use server";

import { revalidatePath } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { storedCompanion } from "@/lib/mascot/companions";
import { companionSchema } from "@/lib/schemas/profile";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/server/auth";

/**
 * Chooses the companion pet. The database only accepts a pet the learner owns that is on
 * sale (trigger profiles_companion_is_owned); the Shiba is stored as null.
 */
export async function setCompanion(companion: unknown): Promise<ActionResult> {
  const parsed = companionSchema.safeParse(companion);
  if (!parsed.success) return { ok: false, error: "mascot.picker.error" };

  const user = await requireUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ companion_pet: storedCompanion(parsed.data) })
    .eq("user_id", user.id);
  if (error) return { ok: false, error: "mascot.picker.error" };

  // The corner companion lives in the layout, the garden draws it too
  revalidatePath("/", "layout");
  return { ok: true };
}
