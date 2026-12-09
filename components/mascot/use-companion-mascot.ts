"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import type { CompanionId } from "@/lib/mascot/companions";
import { mascotLoadPlan } from "@/lib/mascot/load-plan";
import {
  DEFAULT_DURATIONS,
  initialMascot,
  reactMascot,
  stepMascot,
  type MoveDurations,
  type MascotEvent,
  type MascotLine,
  type MascotMood,
} from "@/lib/mascot/mascot-machine";
import { useMascotStore } from "@/lib/stores/mascot";

import { readDeviceHints } from "./device-hints";
import type { MascotScene } from "./mascot-scene";

/** Wait for the page to settle before downloading three.js and the model. */
const START_DELAY_MS = 1200;
/** …then for an idle moment, but start anyway if the browser never reports one. */
const IDLE_TIMEOUT_MS = 4000;
/** Under reduced motion there is no frame loop; the bubble still needs to time out. */
const STILL_TICK_MS = 250;

/**
 * Runs `start` once the page has settled and the main thread is idle, so the mascot never
 * competes with the page itself for the network or the CPU. Returns a cancel function.
 */
function whenPageIsIdle(start: () => void): () => void {
  let idle: number | null = null;
  const timer = window.setTimeout(() => {
    // Safari only gained requestIdleCallback recently
    if ("requestIdleCallback" in window) {
      idle = window.requestIdleCallback(start, { timeout: IDLE_TIMEOUT_MS });
    } else {
      start();
    }
  }, START_DELAY_MS);
  return () => {
    window.clearTimeout(timer);
    if (idle !== null) window.cancelIdleCallback(idle);
  };
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs the corner mascot: loads the chosen companion into `host` once `active`, steps the
 * state machine every frame, and reacts to events from the mascot store (and to `react` for
 * taps). Choosing another companion swaps the scene.
 */
export function useCompanionMascot(
  host: RefObject<HTMLDivElement | null>,
  active: boolean,
  companion: CompanionId,
) {
  const [line, setLine] = useState<MascotLine | null>(null);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");
  const sceneRef = useRef<MascotScene | null>(null);
  const stateRef = useRef<MascotMood | null>(null);
  const durationsRef = useRef<MoveDurations>(DEFAULT_DURATIONS);
  const reducedRef = useRef(false);

  // Applies a new machine state: switches move and bubble only when they change
  const apply = (next: MascotMood) => {
    const previous = stateRef.current;
    stateRef.current = next;
    if (previous?.move !== next.move) sceneRef.current?.play(next.move);
    if (previous?.line !== next.line) setLine(next.line);
  };

  const react = (event: MascotEvent) => {
    const current = stateRef.current ?? initialMascot(Math.random);
    apply(reactMascot(current, event, durationsRef.current));
  };

  useEffect(() => {
    const element = host.current;
    if (!active || !element) return;
    let cancelled = false;
    let still = 0;
    reducedRef.current = prefersReducedMotion();
    stateRef.current = initialMascot(Math.random);

    const tick = (dt: number) => {
      const current = stateRef.current;
      if (!current) return;
      apply(stepMascot(current, dt, durationsRef.current, Math.random, reducedRef.current));
    };

    const cancelStart = whenPageIsIdle(() => {
      // Save-Data or 2G: the corner stays empty (lib/mascot/load-plan.ts)
      if (mascotLoadPlan(readDeviceHints()) === "skip") {
        setStatus("failed");
        return;
      }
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
          scene.play(stateRef.current?.move ?? "idle");
          setStatus("ready");
          if (reducedRef.current) {
            still = window.setInterval(() => tick(STILL_TICK_MS / 1000), STILL_TICK_MS);
          }
        })
        .catch(() => {
          // No WebGL or the model failed to load: the mascot simply does not appear
          if (!cancelled) setStatus("failed");
        });
    });

    return () => {
      cancelled = true;
      cancelStart();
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
