import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { ProfileSettingsForm } from "@/components/forms/profile-settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function StudentSettingsPage() {
  const profile = await requireProfile("student");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account details.</p>
      </div>
      <ProfileSettingsForm fullName={profile.full_name} />
    </div>
  );
}
