import type { DeviceHints } from "@/lib/mascot/load-plan";

/** Same breakpoint as the corner box (`md:size-50` in mascot-dock.tsx). */
const WIDE_SCREEN = "(min-width: 768px)";

/**
 * What the browser reports about the screen and the network. The Network Information API
 * (navigator.connection) exists only in Chromium browsers; elsewhere the network is unknown.
 */
export function readDeviceHints(): DeviceHints {
  const narrowScreen = !window.matchMedia(WIDE_SCREEN).matches;
  if (!("connection" in navigator)) return { narrowScreen, saveData: false, effectiveType: null };
  const connection: unknown = navigator.connection;
  if (typeof connection !== "object" || connection === null) {
    return { narrowScreen, saveData: false, effectiveType: null };
  }
  const saveData = "saveData" in connection && connection.saveData === true;
  const effectiveType =
    "effectiveType" in connection && typeof connection.effectiveType === "string"
      ? connection.effectiveType
      : null;
  return { narrowScreen, saveData, effectiveType };
}
