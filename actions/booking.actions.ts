"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/services/supabase/server";
import { actionError, getPgErrorCode, PG_ERROR_CODES, type ActionResult } from "@/lib/errors";
import { createBookingSchema, rescheduleBookingSchema } from "@/utils/validation/booking.schema";
import { sendBookingRescheduledEmail } from "@/lib/resend";
import dayjs from "@/lib/dayjs";
import type { Database } from "@/types/database.types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];

export async function createBookingIntent(input: {
  teacherId: string;
  startTime: string;
  durationHours: 1 | 2 | 3;
}): Promise<ActionResult<Booking>> {
  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { data: studentProfile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (studentProfile?.role !== "student") {
    return { success: false, error: { code: "NOT_AUTHORIZED", message: "Only students can book sessions." } };
  }

  const { data: hasSub } = await supabase.rpc("has_active_subscription", {
    p_user_id: user.id,
    p_type: "student",
  });
  if (!hasSub) {
    return {
      success: false,
      error: { code: "SUBSCRIPTION_REQUIRED", message: "An active student subscription is required to book a session." },
    };
  }

  // Re-fetch the teacher's current rate from the public listing (never trust a
  // client-supplied price) and confirm they're still publicly bookable.
  const { data: teacher } = await supabase
    .from("public_teacher_listings")
    .select("teacher_id, hourly_rate_kobo")
    .eq("teacher_id", parsed.data.teacherId)
    .maybeSingle();

  if (!teacher) {
    return {
      success: false,
      error: { code: "TEACHER_NOT_BOOKABLE", message: "This teacher isn't currently accepting bookings." },
    };
  }

  const startTime = dayjs(parsed.data.startTime);
  if (startTime.isBefore(dayjs())) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: "That time is in the past." } };
  }

  const endTime = startTime.add(parsed.data.durationHours, "hour");
  const priceKobo = teacher.hourly_rate_kobo * parsed.data.durationHours;

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      teacher_id: parsed.data.teacherId,
      student_id: user.id,
      start_time: startTime.toISOString(),
      end_time: endTime.toISOString(),
      duration_hours: parsed.data.durationHours,
      price_kobo: priceKobo,
      status: "pending_payment",
    })
    .select("*")
    .single();

  if (error) {
    if (getPgErrorCode(error) === PG_ERROR_CODES.EXCLUSION_VIOLATION) {
      return {
        success: false,
        error: { code: "SLOT_UNAVAILABLE", message: "That slot was just booked. Please pick another time." },
      };
    }
    return actionError(error, error.message);
  }

  revalidatePath("/dashboard/sessions");
  revalidatePath("/teacher/calendar");

  return { success: true, data: booking };
}

export async function rescheduleBooking(input: {
  bookingId: string;
  newStartTime: string;
}): Promise<ActionResult<Booking>> {
  const parsed = rescheduleBookingSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { data: existing } = await supabase
    .from("bookings")
    .select("duration_hours")
    .eq("id", parsed.data.bookingId)
    .single();

  if (!existing) {
    return { success: false, error: { code: "BOOKING_NOT_FOUND", message: "Booking not found." } };
  }

  const newStart = dayjs(parsed.data.newStartTime);
  const newEnd = newStart.add(existing.duration_hours, "hour");

  const { data, error } = await supabase.rpc("reschedule_booking", {
    p_booking_id: parsed.data.bookingId,
    p_new_start: newStart.toISOString(),
    p_new_end: newEnd.toISOString(),
  });

  if (error) {
    const code = getPgErrorCode(error);
    if (code === PG_ERROR_CODES.RESCHEDULE_LIMIT) {
      return {
        success: false,
        error: {
          code: "RESCHEDULE_LIMIT_EXCEEDED",
          message: "You've reached the maximum of 3 reschedules this month for this student.",
        },
      };
    }
    if (code === PG_ERROR_CODES.EXCLUSION_VIOLATION) {
      return { success: false, error: { code: "SLOT_UNAVAILABLE", message: "You already have another session at that time." } };
    }
    if (code === PG_ERROR_CODES.BOOKING_NOT_RESCHEDULABLE) {
      return { success: false, error: { code: "BOOKING_NOT_RESCHEDULABLE", message: "Only confirmed bookings can be rescheduled." } };
    }
    return actionError(error, error.message);
  }

  const booking = data as Booking;

  const { data: student } = await supabase
    .from("profiles")
    .select("email")
    .eq("id", booking.student_id)
    .single();
  const { data: teacher } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", booking.teacher_id)
    .single();

  if (student && teacher) {
    await sendBookingRescheduledEmail(
      student.email,
      teacher.full_name,
      dayjs(booking.start_time).format("dddd, MMMM D [at] h:mm A"),
    );
  }

  revalidatePath("/dashboard/sessions");
  revalidatePath("/teacher/calendar");

  return { success: true, data: booking };
}
