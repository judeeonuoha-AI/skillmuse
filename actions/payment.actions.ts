"use server";

import crypto from "node:crypto";
import { createClient } from "@/services/supabase/server";
import { initializeTransaction } from "@/lib/paystack";
import { getSubscriptionPriceKobo } from "@/services/platform-settings.service";
import { actionError, type ActionResult } from "@/lib/errors";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function generateReference() {
  return `sm_${crypto.randomUUID().replace(/-/g, "")}`;
}

export async function initSessionPayment(bookingId: string): Promise<ActionResult<{ authorizationUrl: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { data: booking } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", bookingId)
    .eq("student_id", user.id)
    .single();

  if (!booking) {
    return { success: false, error: { code: "BOOKING_NOT_FOUND", message: "Booking not found." } };
  }

  if (booking.status !== "pending_payment") {
    return { success: false, error: { code: "INVALID_STATE", message: "This booking is no longer awaiting payment." } };
  }

  const reference = generateReference();

  const { error: insertError } = await supabase.from("payments").insert({
    paystack_reference: reference,
    payer_id: user.id,
    type: "session",
    booking_id: booking.id,
    amount_kobo: booking.price_kobo,
    status: "pending",
  });

  if (insertError) return actionError(insertError, insertError.message);

  try {
    const result = await initializeTransaction({
      email: user.email!,
      amountKobo: booking.price_kobo,
      reference,
      callbackUrl: `${siteUrl}/payments/callback`,
      metadata: { type: "session", bookingId: booking.id },
    });
    return { success: true, data: { authorizationUrl: result.data.authorization_url } };
  } catch (err) {
    return actionError(err, err instanceof Error ? err.message : "Failed to start payment.");
  }
}

export async function initSubscriptionPayment(
  type: "student" | "teacher",
): Promise<ActionResult<{ authorizationUrl: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: { code: "NOT_AUTHORIZED", message: "Please log in again." } };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== type) {
    return { success: false, error: { code: "NOT_AUTHORIZED", message: "Subscription type doesn't match your account." } };
  }

  const amountKobo = await getSubscriptionPriceKobo(type);
  if (!amountKobo) {
    return { success: false, error: { code: "CONFIG_ERROR", message: "Subscription pricing isn't configured yet." } };
  }

  const reference = generateReference();
  const paymentType = type === "student" ? "student_subscription" : "teacher_subscription";

  const { error: insertError } = await supabase.from("payments").insert({
    paystack_reference: reference,
    payer_id: user.id,
    type: paymentType,
    amount_kobo: amountKobo,
    status: "pending",
  });

  if (insertError) return actionError(insertError, insertError.message);

  try {
    const result = await initializeTransaction({
      email: user.email!,
      amountKobo,
      reference,
      callbackUrl: `${siteUrl}/payments/callback`,
      metadata: { type: paymentType, userId: user.id },
    });
    return { success: true, data: { authorizationUrl: result.data.authorization_url } };
  } catch (err) {
    return actionError(err, err instanceof Error ? err.message : "Failed to start payment.");
  }
}
