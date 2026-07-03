"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/services/supabase/server";
import { actionError, type ActionResult } from "@/lib/errors";

export async function markNotificationRead(notificationId: string): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId);

  if (error) return actionError(error, error.message);
  revalidatePath("/dashboard/notifications");
  return { success: true, data: null };
}

export async function markAllNotificationsRead(): Promise<ActionResult<null>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);

  if (error) return actionError(error, error.message);
  revalidatePath("/dashboard/notifications");
  return { success: true, data: null };
}
