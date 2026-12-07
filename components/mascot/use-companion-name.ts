"use client";

import { useTranslations } from "next-intl";

import type { CompanionId } from "@/lib/mascot/companions";
import type { PetId } from "@/lib/garden/pets";

/** Name of a companion or pet in the display language (the Shiba is not a shop item). */
export function useCompanionName(): (id: CompanionId | PetId) => string {
  const t = useTranslations("mascot");
  const tShop = useTranslations("shop.items");
  return (id) => (id === "shiba" ? t("shiba") : tShop(`${id}.name`));
}
