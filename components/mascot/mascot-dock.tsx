"use client";

import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";

import type { CompanionId } from "@/lib/mascot/companions";
import { useMascotStore } from "@/lib/stores/mascot";
import { cn } from "@/lib/utils";

import { MascotBubble } from "./mascot-bubble";
import { MASCOT_OFF } from "./mascot-flag";
import { useCompanionName } from "./use-companion-name";
import { prefersReducedMotion, useCompanionMascot } from "./use-companion-mascot";

/**
 * Pages without the corner companion: the garden has its own walking on the island, and the
 * dictation screen keeps its play / check bar pinned to the bottom on phones.
 */
const HIDDEN_ON = [/^\/garden/, /^\/lessons\/[^/]+\/dictation/];
/** How long the dash off-screen lasts before opening the garden, ms. */
const DASH_MS = 750;

const noop = () => () => {};

interface MascotDockProps {
  /** The learner's companion pet (companion-pet spec §3.1); the Shiba by default. */
  companion: CompanionId;
}

/**
 * The companion in the bottom-right corner of every signed-in page. It idles, fidgets, reacts
 * to what the learner does (see lib/stores/mascot), and dashes off to the garden when tapped.
 */
export function MascotDock({ companion }: MascotDockProps) {
  const t = useTranslations("mascot");
  const nameOf = useCompanionName();
  const pathname = usePathname();
  const router = useRouter();
  const enabled = useMascotStore((state) => state.enabled);
  // The persisted preference is only known in the browser; render nothing on the server
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  // The page the dash started from; back on any other page the companion stands in its corner
  const [dashFrom, setDashFrom] = useState<string | null>(null);
  const dashing = dashFrom === pathname;
  const host = useRef<HTMLDivElement>(null);

  const hiddenHere = HIDDEN_ON.some((pattern) => pattern.test(pathname));
  const active = !MASCOT_OFF && hydrated && enabled && !hiddenHere;
  const { line, status, react } = useCompanionMascot(host, active, companion);

  if (!active || status === "failed") return null;

  const goToGarden = () => {
    if (dashing) return;
    if (prefersReducedMotion()) {
      router.push("/garden");
      return;
    }
    setDashFrom(pathname);
    react("celebrate");
    window.setTimeout(() => router.push("/garden"), DASH_MS);
  };

  return (
    <div
      className={cn(
        "pointer-events-none fixed right-0 bottom-18 z-40 size-31 md:right-3 md:bottom-2 md:size-50",
        "transition-[translate,opacity] ease-in",
        dashing ? "translate-x-[130%] opacity-0 duration-700" : "duration-300",
        status === "ready" ? "opacity-100" : "opacity-0",
      )}
    >
      <MascotBubble line={line ? t(`say.${line}`) : null} />
      <button
        type="button"
        onClick={goToGarden}
        // Hovering says hello, but never talks over a reaction that is still on screen
        onMouseEnter={() => {
          if (!line) react("greet");
        }}
        aria-label={t("open", { name: nameOf(companion) })}
        title={t("open", { name: nameOf(companion) })}
        disabled={status !== "ready" || dashing}
        className={cn(
          "absolute inset-x-[18%] top-[22%] bottom-[6%] cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          // Nothing to tap until the companion is drawn; until then clicks reach the page below
          status === "ready" && !dashing ? "pointer-events-auto" : "pointer-events-none",
        )}
      />
      <div ref={host} aria-hidden className="size-full" />
    </div>
  );
}
