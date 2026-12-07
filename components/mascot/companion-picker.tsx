"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";

import type { CompanionId, CompanionOption } from "@/lib/mascot/companions";
import { isShopItemId, SHOP_ITEMS } from "@/lib/shop/catalog";
import { cn } from "@/lib/utils";
import { setCompanion } from "@/server/actions/companion";

import { useCompanionName } from "./use-companion-name";

/** The Shiba is not sold, so its picture lives with its model. */
const SHIBA_IMAGE = "/mascot/shiba.png";

function imageOf(id: CompanionOption["id"]): string | null {
  if (id === "shiba") return SHIBA_IMAGE;
  const item = isShopItemId(id) ? SHOP_ITEMS[id] : null;
  return item && "image" in item ? item.image : null;
}

interface CompanionPickerProps {
  options: CompanionOption[];
  current: CompanionId;
  /** Tells radio groups apart when the picker shows twice on one page. */
  name?: string;
}

/**
 * Chooses the one pet that keeps the learner company (companion-pet spec §3.1, §7): the
 * Shiba and the owned pets as radio cards; owned pets without a 3D model show as coming soon.
 */
export function CompanionPicker({ options, current, name = "companion" }: CompanionPickerProps) {
  const t = useTranslations("mascot.picker");
  const tRoot = useTranslations();
  const nameOf = useCompanionName();
  const [isPending, startTransition] = useTransition();
  const [chosen, setChosen] = useOptimistic(current);
  const [announcement, setAnnouncement] = useState("");

  const choose = (id: CompanionId) =>
    startTransition(async () => {
      setChosen(id);
      const result = await setCompanion(id);
      if (result.ok) setAnnouncement(t("chosen", { name: nameOf(id) }));
      else toast.error(tRoot(result.error ?? "errors.unexpected"));
    });

  return (
    <fieldset id={name} className="scroll-mt-20 space-y-2" aria-busy={isPending}>
      <legend className="mono-label mb-1">{t("title")}</legend>
      <p className="text-sm text-muted-foreground">{t("hint")}</p>
      <div
        role="radiogroup"
        aria-label={t("title")}
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {options.map((option) => {
          const selected = option.available && option.id === chosen;
          const image = imageOf(option.id);
          return (
            <label
              key={option.id}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1 border-2 border-border px-2 pt-2 pb-1.5 text-center text-sm",
                "has-focus-visible:ring-2 has-focus-visible:ring-ring",
                selected && "bg-tint-mint font-semibold",
                !option.available && "cursor-not-allowed text-muted-foreground",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected}
                disabled={!option.available || isPending}
                onChange={() => {
                  if (option.available) choose(option.id);
                }}
                className="sr-only"
              />
              {image && (
                <Image
                  src={image}
                  alt=""
                  width={56}
                  height={56}
                  className={cn(
                    "size-14 object-contain",
                    !option.available && "opacity-40 grayscale",
                  )}
                />
              )}
              <span>{nameOf(option.id)}</span>
              <span className="mono-label text-[0.65rem]">
                {selected ? t("current") : !option.available ? t("soon") : " "}
              </span>
            </label>
          );
        })}
      </div>
      <Link href="/shop" className="inline-block text-sm underline underline-offset-4">
        {t("shop")}
      </Link>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </fieldset>
  );
}
