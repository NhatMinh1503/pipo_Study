import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { PageContainer } from "@/components/common/page-container";
import { PageHeader } from "@/components/common/page-header";
import { CompanionPicker } from "@/components/mascot/companion-picker";
import { MascotSetting } from "@/components/mascot/mascot-setting";
import { InstallApp } from "@/components/pwa/install-app";
import { Skeleton } from "@/components/ui/skeleton";
import { requireOnboardedProfile } from "@/server/profile";
import { getCompanionChoice } from "@/server/queries/companion";

import { DeleteAccount } from "./_components/delete-account";
import { SettingsForm } from "./_components/settings-form";

export const metadata: Metadata = { title: "Settings" };

async function SettingsContent() {
  const [profile, t, companion] = await Promise.all([
    requireOnboardedProfile(),
    getTranslations("settings"),
    getCompanionChoice(),
  ]);
  const timeZones = Intl.supportedValuesOf("timeZone");

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <SettingsForm
        initial={{
          learningLanguage: profile.learning_language ?? "ja",
          level: profile.level ?? "N5",
          displayLanguage: profile.display_language,
          timeZone: timeZones.includes(profile.timezone) ? profile.timezone : "Asia/Tokyo",
        }}
        timeZones={timeZones}
      />
      <section className="sheet-tight space-y-4 p-4">
        <CompanionPicker options={companion.options} current={companion.current} />
        <MascotSetting />
      </section>
      <InstallApp />
      <DeleteAccount />
    </>
  );
}

export default function SettingsPage() {
  return (
    <PageContainer>
      <Suspense fallback={<Skeleton className="h-96 border-2 border-border" />}>
        <SettingsContent />
      </Suspense>
    </PageContainer>
  );
}
