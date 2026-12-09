"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { ActionResult } from "@/lib/action-result";
import { pickPassage } from "@/lib/battle/passages";
import { createClient } from "@/lib/supabase/server";
import { requireOnboardedProfile } from "@/server/profile";
import { createAdminClient } from "@/server/supabase-admin";

/**
 * Finds an opponent learning the same language (or opens a waiting room) and enters it.
 * The passage is always picked here: join_battle_as only runs with the secret key, so a
 * learner cannot open a room with a text of their own (migration 20261209010000).
 */
export async function findBattle(): Promise<ActionResult> {
  const profile = await requireOnboardedProfile();
  const { learning_language: language, level } = profile;
  if (!language || !level) return { ok: false, error: "errors.unexpected" };
  const supabase = await createClient();
  // Passages of the last battles (first sentence identifies one) are skipped while others remain
  const { data: recent } = await supabase
    .from("battles")
    .select("sentences")
    .order("created_at", { ascending: false })
    .limit(10);
  const played = (recent ?? []).map((battle) => battle.sentences[0] ?? "");
  const { data: battleId, error } = await createAdminClient().rpc("join_battle_as", {
    p_user_id: profile.user_id,
    p_language: language,
    p_level: level,
    p_sentences: pickPassage(language, level, played),
  });
  if (error || !battleId) return { ok: false, error: "errors.unexpected" };
  redirect(`/battle/${battleId}`);
}

/** Cancels a waiting battle or forfeits an active one. */
export async function leaveBattle(battleId: unknown): Promise<ActionResult> {
  const id = z.uuid().safeParse(battleId);
  if (!id.success) return { ok: false, error: "errors.unexpected" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("leave_battle", { p_battle_id: id.data });
  return error ? { ok: false, error: "errors.unexpected" } : { ok: true };
}

/** "I still have this battle open." Sent about every 15 s by the battle room. */
export async function sendBattleHeartbeat(battleId: unknown): Promise<ActionResult> {
  const id = z.uuid().safeParse(battleId);
  if (!id.success) return { ok: false, error: "errors.unexpected" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("battle_heartbeat", { p_battle_id: id.data });
  return error ? { ok: false, error: "errors.unexpected" } : { ok: true };
}

/**
 * Asks the server to close the battle because the opponent has been absent too long.
 * `ok: true` only when the battle was closed in the caller's favour.
 */
export async function claimBattleTimeout(battleId: unknown): Promise<ActionResult> {
  const id = z.uuid().safeParse(battleId);
  if (!id.success) return { ok: false, error: "errors.unexpected" };
  const supabase = await createClient();
  const { data: claimed, error } = await supabase.rpc("claim_battle_timeout", {
    p_battle_id: id.data,
  });
  if (error) return { ok: false, error: "errors.unexpected" };
  return claimed ? { ok: true } : { ok: false };
}

/**
 * Nobody to play with: race a recorded run of another learner instead (ghost mode).
 * The battle stays the same room; the server swaps in the recorded passage.
 */
export async function startGhostBattle(battleId: unknown): Promise<ActionResult> {
  const id = z.uuid().safeParse(battleId);
  if (!id.success) return { ok: false, error: "errors.unexpected" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("start_ghost_battle", { p_battle_id: id.data });
  if (error?.code === "P0002") return { ok: false, error: "battle.ghost.none" };
  return error ? { ok: false, error: "errors.unexpected" } : { ok: true };
}
