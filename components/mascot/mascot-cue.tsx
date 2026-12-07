"use client";

import { useEffect } from "react";

import type { MascotEvent } from "@/lib/mascot/mascot-machine";
import { mascotReact } from "@/lib/stores/mascot";

interface MascotCueProps {
  event: MascotEvent;
}

/** Drop into a server-rendered page to make the mascot react once when the page opens. */
export function MascotCue({ event }: MascotCueProps) {
  useEffect(() => mascotReact(event), [event]);
  return null;
}
