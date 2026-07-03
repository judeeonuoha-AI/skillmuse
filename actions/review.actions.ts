"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/services/supabase/server";
import { actionError, type ActionResult } from "@/lib/errors";
import { createReviewSchema, type CreateReviewInput } from "@/utils/validation/review.schema";

export async function createReview(input: CreateReviewInput): Promise<ActionResult<null>> {
  const parsed = createReviewSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { data: booking } = await supabase
    .from("bookings")
    .select("teacher_id, student_id, status")
    .eq("id", parsed.data.bookingId)
    .single();

  if (!booking || booking.student_id !== user.id) {
    return { success: false, error: { code: "NOT_AUTHORIZED", message: "You can only review your own sessions." } };
  }
  if (booking.status !== "completed") {
    return { success: false, error: { code: "INVALID_STATE", message: "You can only review completed sessions." } };
  }

  const { error } = await supabase.from("reviews").insert({
    booking_id: parsed.data.bookingId,
    student_id: user.id,
    teacher_id: booking.teacher_id,
    rating: parsed.data.rating,
    comment: parsed.data.comment || null,
  });

  if (error) return actionError(error, error.message);

  revalidatePath("/dashboard/reviews");
  revalidatePath(`/teachers/${booking.teacher_id}`);
  revalidatePath("/teacher/reviews");

  return { success: true, data: null };
}
