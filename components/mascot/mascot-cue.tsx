"use client";

import { useEffect } from "react";

import type { ShibaEvent } from "@/lib/mascot/shiba-machine";
import { mascotReact } from "@/lib/stores/mascot";

interface MascotCueProps {
  event: ShibaEvent;
}

/** Drop into a server-rendered page to make the mascot react once when the page opens. */
export function MascotCue({ event }: MascotCueProps) {
  useEffect(() => mascotReact(event), [event]);
  return null;
}
