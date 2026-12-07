"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import type { CompanionId } from "@/lib/mascot/companions";
import {
  DEFAULT_DURATIONS,
  initialShiba,
  reactShiba,
  stepShiba,
  type ShibaDurations,
  type ShibaEvent,
  type ShibaLine,
  type ShibaState,
} from "@/lib/mascot/shiba-machine";
import { useMascotStore } from "@/lib/stores/mascot";

import type { MascotScene } from "./mascot-scene";

/** Wait for the page to settle before downloading three.js and the model. */
const START_DELAY_MS = 1200;
/** Under reduced motion there is no frame loop; the bubble still needs to time out. */
const STILL_TICK_MS = 250;

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs the corner mascot: loads the chosen companion into `host` once `active`, steps the
 * state machine every frame, and reacts to events from the mascot store (and to `react` for
 * taps). Choosing another companion swaps the scene.
 */
export function useShibaMascot(
  host: RefObject<HTMLDivElement | null>,
  active: boolean,
  companion: CompanionId,
) {
  const [line, setLine] = useState<ShibaLine | null>(null);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");
  const sceneRef = useRef<MascotScene | null>(null);
  const stateRef = useRef<ShibaState | null>(null);
  const durationsRef = useRef<ShibaDurations>(DEFAULT_DURATIONS);
  const reducedRef = useRef(false);

  // Applies a new machine state: switches clip and bubble only when they change
  const apply = (next: ShibaState) => {
    const previous = stateRef.current;
    stateRef.current = next;
    if (previous?.clip !== next.clip) sceneRef.current?.play(next.clip);
    if (previous?.line !== next.line) setLine(next.line);
  };

  const react = (event: ShibaEvent) => {
    const current = stateRef.current ?? initialShiba(Math.random);
    apply(reactShiba(current, event, durationsRef.current));
  };

  useEffect(() => {
    const element = host.current;
    if (!active || !element) return;
    let cancelled = false;
    let still = 0;
    reducedRef.current = prefersReducedMotion();
    stateRef.current = initialShiba(Math.random);

    const tick = (dt: number) => {
      const current = stateRef.current;
      if (!current) return;
      apply(stepShiba(current, dt, durationsRef.current, Math.random, reducedRef.current));
    };

    const timeout = window.setTimeout(() => {
      void import("./mascot-scene")
        .then(({ createMascotScene }) =>
          createMascotScene(element, {
            companion,
            reducedMotion: reducedRef.current,
            onFrame: tick,
          }),
        )
        .then((scene) => {
          if (cancelled) {
            scene.dispose();
            return;
          }
          sceneRef.current = scene;
          durationsRef.current = scene.durations;
          scene.play(stateRef.current?.clip ?? "idle");
          setStatus("ready");
          if (reducedRef.current) {
            still = window.setInterval(() => tick(STILL_TICK_MS / 1000), STILL_TICK_MS);
          }
        })
        .catch(() => {
          // No WebGL or the model failed to load: the mascot simply does not appear
          if (!cancelled) setStatus("failed");
        });
    }, START_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      window.clearInterval(still);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      stateRef.current = null;
      setStatus("idle");
      setLine(null);
    };
  }, [active, host, companion]);

  // Events sent by any page through the store
  const pending = useMascotStore((state) => state.pending);
  const seenRef = useRef(pending?.id ?? 0);
  useEffect(() => {
    if (!pending || pending.id === seenRef.current) return;
    seenRef.current = pending.id;
    if (stateRef.current) react(pending.event);
    // react only touches refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  return { line, status, react };
}
