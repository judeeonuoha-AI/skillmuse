"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/services/supabase/server";
import { actionError, type ActionResult } from "@/lib/errors";

export async function toggleSavedTeacher(teacherId: string): Promise<ActionResult<{ saved: boolean }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { data: existing } = await supabase
    .from("saved_teachers")
    .select("*")
    .eq("student_id", user.id)
    .eq("teacher_id", teacherId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("saved_teachers")
      .delete()
      .eq("student_id", user.id)
      .eq("teacher_id", teacherId);
    if (error) return actionError(error, error.message);
    revalidatePath("/dashboard/saved");
    revalidatePath(`/teachers/${teacherId}`);
    return { success: true, data: { saved: false } };
  }

  const { error } = await supabase.from("saved_teachers").insert({ student_id: user.id, teacher_id: teacherId });
  if (error) return actionError(error, error.message);

  revalidatePath("/dashboard/saved");
  revalidatePath(`/teachers/${teacherId}`);
  return { success: true, data: { saved: true } };
}
