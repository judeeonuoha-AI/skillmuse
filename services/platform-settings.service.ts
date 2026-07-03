import { createClient } from "@/services/supabase/server";
import { PLATFORM_SETTING_KEYS } from "@/lib/constants";

export async function getPlatformSetting(key: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("platform_settings").select("value").eq("key", key).maybeSingle();
  if (error) throw error;
  return data?.value ?? null;
}

export async function getAllPlatformSettings() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("platform_settings").select("*").order("key");
  if (error) throw error;
  return data;
}

export async function getSubscriptionPriceKobo(type: "student" | "teacher"): Promise<number> {
  const key =
    type === "student"
      ? PLATFORM_SETTING_KEYS.studentSubscriptionPriceKobo
      : PLATFORM_SETTING_KEYS.teacherSubscriptionPriceKobo;
  const value = await getPlatformSetting(key);
  return value ? Number(value) : 0;
}

export async function getSubscriptionPeriodDays(): Promise<number> {
  const value = await getPlatformSetting(PLATFORM_SETTING_KEYS.subscriptionPeriodDays);
  return value ? Number(value) : 30;
}
