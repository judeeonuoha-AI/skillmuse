import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getAllPlatformSettings } from "@/services/platform-settings.service";
import { PlatformSettingsForm } from "@/components/admin/platform-settings-form";

export const metadata: Metadata = { title: "Platform settings" };

export default async function AdminSettingsPage() {
  await requireProfile("admin");
  const settings = await getAllPlatformSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform settings</h1>
        <p className="text-muted-foreground">Prices and configuration used across SkillMuse.</p>
      </div>
      <PlatformSettingsForm settings={settings} />
    </div>
  );
}
