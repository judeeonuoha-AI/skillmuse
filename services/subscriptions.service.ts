import { createClient } from "@/services/supabase/server";
import dayjs from "@/lib/dayjs";

export async function getLatestSubscription(userId: string, type: "student" | "teacher") {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .eq("type", type)
    .order("current_period_end", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function hasActiveSubscription(userId: string, type: "student" | "teacher") {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("has_active_subscription", { p_user_id: userId, p_type: type });
  if (error) throw error;
  return Boolean(data);
}

export function isSubscriptionActive(currentPeriodEnd: string): boolean {
  return dayjs(currentPeriodEnd).isAfter(dayjs());
}
