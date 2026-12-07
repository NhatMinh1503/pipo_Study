import "server-only";

import { PET_IDS } from "@/lib/garden/pets";
import {
  companionFor,
  companionOptions,
  type CompanionId,
  type CompanionOption,
} from "@/lib/mascot/companions";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/server/profile";

export interface CompanionChoice {
  current: CompanionId;
  options: CompanionOption[];
}

/** The learner's companion and what they can switch to. RLS scopes purchases to the user. */
export async function getCompanionChoice(): Promise<CompanionChoice> {
  const supabase = await createClient();
  const [profile, purchases] = await Promise.all([
    getCurrentProfile(),
    supabase.from("purchases").select("item_id"),
  ]);
  return {
    current: companionFor(profile?.companion_pet),
    options: companionOptions(
      (purchases.data ?? []).map((row) => row.item_id),
      PET_IDS,
    ),
  };
}
