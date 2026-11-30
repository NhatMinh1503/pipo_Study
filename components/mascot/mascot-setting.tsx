"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { useMascotStore } from "@/lib/stores/mascot";

const noop = () => () => {};

/** Settings switch to show or hide the corner Shiba (kept on this device). */
export function MascotSetting() {
  const t = useTranslations("mascot");
  const enabled = useMascotStore((state) => state.enabled);
  const setEnabled = useMascotStore((state) => state.setEnabled);
  // The saved choice lives in localStorage, so the server render cannot know it
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  return (
    <section className="sheet-tight flex items-start gap-3 p-4">
      <input
        id="mascot-enabled"
        type="checkbox"
        className="mt-1 size-4 accent-primary"
        checked={mounted ? enabled : true}
        disabled={!mounted}
        onChange={(event) => setEnabled(event.target.checked)}
      />
      <label htmlFor="mascot-enabled" className="space-y-0.5">
        <span className="block font-heading font-semibold">{t("settingLabel")}</span>
        <span className="block text-sm text-muted-foreground">{t("settingHint")}</span>
      </label>
    </section>
  );
}
