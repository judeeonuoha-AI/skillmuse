"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/services/supabase/server";
import { actionError, type ActionResult } from "@/lib/errors";
import { availabilityRuleSchema, type AvailabilityRuleInput } from "@/utils/validation/booking.schema";
import { DEFAULT_TIMEZONE } from "@/lib/constants";

function rulesOverlap(a: AvailabilityRuleInput, b: AvailabilityRuleInput) {
  return a.dayOfWeek === b.dayOfWeek && a.startTime < b.endTime && b.startTime < a.endTime;
}

/** Replaces a teacher's entire weekly availability with the given set of rules. */
export async function setWeeklyAvailability(rules: AvailabilityRuleInput[]): Promise<ActionResult<null>> {
  for (const rule of rules) {
    const parsed = availabilityRuleSchema.safeParse(rule);
    if (!parsed.success) {
      return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid rule." } };
    }
  }

  for (let i = 0; i < rules.length; i++) {
    for (let j = i + 1; j < rules.length; j++) {
      if (rulesOverlap(rules[i], rules[j])) {
        return {
          success: false,
          error: { code: "OVERLAPPING_RULES", message: "Two of your availability windows overlap on the same day." },
        };
      }
    }
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { error: deleteError } = await supabase.from("availability_rules").delete().eq("teacher_id", user.id);
  if (deleteError) return actionError(deleteError, deleteError.message);

  if (rules.length > 0) {
    const { error: insertError } = await supabase.from("availability_rules").insert(
      rules.map((rule) => ({
        teacher_id: user.id,
        day_of_week: rule.dayOfWeek,
        start_time: rule.startTime,
        end_time: rule.endTime,
        timezone: DEFAULT_TIMEZONE,
      })),
    );
    if (insertError) return actionError(insertError, insertError.message);
  }

  revalidatePath("/teacher/availability");
  revalidatePath(`/teachers/${user.id}`);

  return { success: true, data: null };
}
