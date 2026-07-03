"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/services/supabase/server";
import { actionError, type ActionResult } from "@/lib/errors";
import { nairaToKobo } from "@/utils/format";
import {
  teacherProfileSchema,
  profileSettingsSchema,
  type TeacherProfileInput,
  type ProfileSettingsInput,
} from "@/utils/validation/profile.schema";

export async function updateTeacherProfile(input: TeacherProfileInput): Promise<ActionResult<null>> {
  const parsed = teacherProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const {
    bio,
    categoryIds,
    skills,
    yearsExperience,
    portfolioUrl,
    linkedinUrl,
    behanceUrl,
    dribbbleUrl,
    languages,
    hourlyRateNaira,
  } = parsed.data;

  const { error: upsertError } = await supabase.from("teacher_profiles").upsert({
    teacher_id: user.id,
    bio,
    skills,
    years_experience: yearsExperience,
    portfolio_url: portfolioUrl || null,
    linkedin_url: linkedinUrl || null,
    behance_url: behanceUrl || null,
    dribbble_url: dribbbleUrl || null,
    languages,
    hourly_rate_kobo: nairaToKobo(hourlyRateNaira),
  });

  if (upsertError) return actionError(upsertError, upsertError.message);

  const { error: deleteError } = await supabase
    .from("teacher_categories")
    .delete()
    .eq("teacher_id", user.id);
  if (deleteError) return actionError(deleteError, deleteError.message);

  const { error: insertError } = await supabase
    .from("teacher_categories")
    .insert(categoryIds.map((categoryId) => ({ teacher_id: user.id, category_id: categoryId })));
  if (insertError) return actionError(insertError, insertError.message);

  revalidatePath("/teacher/profile");
  revalidatePath(`/teachers/${user.id}`);

  return { success: true, data: null };
}

export async function updateProfileSettings(input: ProfileSettingsInput): Promise<ActionResult<null>> {
  const parsed = profileSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", user.id);

  if (error) return actionError(error, error.message);

  revalidatePath("/dashboard/settings");
  revalidatePath("/teacher/profile");

  return { success: true, data: null };
}
