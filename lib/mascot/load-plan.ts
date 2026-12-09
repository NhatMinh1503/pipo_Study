/**
 * How much of a companion model to download on this device.
 *
 * The corner mascot is decoration next to the learning, so it adapts to the device:
 * - "skip": the visitor asked the browser to save data (Save-Data) or is on 2G. The corner
 *   stays empty rather than spend ~1.3 MB (three.js + model) of a tight data plan.
 * - "compact": a phone-sized screen (the corner box is 124 px there) or a 3G connection gets
 *   the model with 1024 px textures: about a third of the download and GPU memory, and no
 *   visible difference at that size (compared side by side on 2026-12-09).
 * - "full": everything else keeps the 2048 px textures Minh asked for on desktop.
 */
export type MascotLoad = "skip" | "compact" | "full";

export interface DeviceHints {
  /** Narrower than the md breakpoint (768 px), where the corner box shrinks to 124 px. */
  narrowScreen: boolean;
  /** navigator.connection.saveData (Chromium only; false when unknown). */
  saveData: boolean;
  /** navigator.connection.effectiveType: "slow-2g" | "2g" | "3g" | "4g", or null when unknown. */
  effectiveType: string | null;
}

const SLOW_CONNECTIONS: readonly string[] = ["slow-2g", "2g"];

/** Decides what to download from what the browser reports about the screen and network. */
export function mascotLoadPlan(hints: DeviceHints): MascotLoad {
  if (hints.saveData) return "skip";
  if (hints.effectiveType !== null && SLOW_CONNECTIONS.includes(hints.effectiveType)) {
    return "skip";
  }
  if (hints.narrowScreen || hints.effectiveType === "3g") return "compact";
  return "full";
}

/** A rigged companion's two model files. */
export interface CompanionModels {
  url: string;
  compactUrl: string;
}

/**
 * The model file for a plan. The garden draws its companion whatever the plan says (the
 * learner opened the 3D garden on purpose), so "skip" falls back to the compact model there.
 */
export function companionModelUrl(models: CompanionModels, plan: MascotLoad): string {
  return plan === "full" ? models.url : models.compactUrl;
}
