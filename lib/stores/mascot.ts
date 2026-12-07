"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { MascotEvent } from "@/lib/mascot/mascot-machine";

interface MascotState {
  /** The learner can hide the corner mascot in Settings; on by default. */
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  /**
   * The latest app event for the mascot. `id` grows on every call so the same event twice in
   * a row (two correct sentences) is still seen as new.
   */
  pending: { event: MascotEvent; id: number } | null;
  /** Any page calls this; the mascot (corner or garden) decides how to react. */
  react: (event: MascotEvent) => void;
}

export const useMascotStore = create<MascotState>()(
  persist(
    (set) => ({
      enabled: true,
      setEnabled: (value) => set({ enabled: value }),
      pending: null,
      react: (event) => set((state) => ({ pending: { event, id: (state.pending?.id ?? 0) + 1 } })),
    }),
    {
      name: "pipo-mascot",
      storage: createJSONStorage(() => localStorage),
      // Only the preference is remembered; events are for this page visit
      partialize: (state) => ({ enabled: state.enabled }),
    },
  ),
);

/** Tells the mascot about something from outside React (event handlers, callbacks). */
export function mascotReact(event: MascotEvent): void {
  useMascotStore.getState().react(event);
}
