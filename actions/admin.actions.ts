"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/services/supabase/server";
import { actionError, type ActionResult } from "@/lib/errors";
import { sendTeacherApprovalEmail } from "@/lib/resend";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, ok: false as const };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { supabase, ok: profile?.role === "admin", userId: user.id };
}

export async function approveTeacher(teacherId: string): Promise<ActionResult<null>> {
  const { supabase, ok, userId } = await requireAdmin();
  if (!ok) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Admin access required." } };

  const { error } = await supabase
    .from("teacher_profiles")
    .update({ is_approved: true, approved_at: new Date().toISOString(), approved_by: userId })
    .eq("teacher_id", teacherId);

  if (error) return actionError(error, error.message);

  await supabase.from("notifications").insert({
    user_id: teacherId,
    type: "teacher_approved",
    title: "You're approved!",
    body: "Your teacher profile has been approved and can now be discovered by students.",
  });

  const { data: teacher } = await supabase.from("profiles").select("full_name, email").eq("id", teacherId).single();
  if (teacher) await sendTeacherApprovalEmail(teacher.email, teacher.full_name);

  revalidatePath("/admin/teachers");
  revalidatePath(`/teachers/${teacherId}`);

  return { success: true, data: null };
}

export async function setUserSuspended(userId: string, suspended: boolean): Promise<ActionResult<null>> {
  const { supabase, ok } = await requireAdmin();
  if (!ok) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Admin access required." } };

  const { error } = await supabase.from("profiles").update({ is_suspended: suspended }).eq("id", userId);
  if (error) return actionError(error, error.message);

  revalidatePath("/admin/teachers");
  return { success: true, data: null };
}

export async function createCategory(name: string): Promise<ActionResult<null>> {
  const { supabase, ok } = await requireAdmin();
  if (!ok) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Admin access required." } };

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const { error } = await supabase.from("categories").insert({ name: name.trim(), slug });
  if (error) return actionError(error, error.message);

  revalidatePath("/admin/categories");
  return { success: true, data: null };
}

export async function deleteCategory(categoryId: number): Promise<ActionResult<null>> {
  const { supabase, ok } = await requireAdmin();
  if (!ok) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Admin access required." } };

  const { error } = await supabase.from("categories").delete().eq("id", categoryId);
  if (error) return actionError(error, error.message);

  revalidatePath("/admin/categories");
  return { success: true, data: null };
}

export async function updatePlatformSetting(key: string, value: string): Promise<ActionResult<null>> {
  const { supabase, ok, userId } = await requireAdmin();
  if (!ok) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Admin access required." } };

  const { error } = await supabase
    .from("platform_settings")
    .update({ value, updated_by: userId })
    .eq("key", key);

  if (error) return actionError(error, error.message);

  revalidatePath("/admin/settings");
  return { success: true, data: null };
}
