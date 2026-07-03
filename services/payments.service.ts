import "server-only";
import { createAdminClient } from "@/services/supabase/admin";
import { getSubscriptionPeriodDays } from "@/services/platform-settings.service";
import { sendBookingConfirmationEmail, sendSessionReceiptEmail, sendSubscriptionConfirmationEmail } from "@/lib/resend";
import { formatKobo } from "@/utils/format";
import dayjs from "@/lib/dayjs";
import type { Database } from "@/types/database.types";
import type { PaystackVerifyResponse } from "@/lib/paystack";

type Payment = Database["public"]["Tables"]["payments"]["Row"];

export type ProcessPaymentResult =
  | { alreadyProcessed: true; payment: Payment }
  | { alreadyProcessed: false; payment: Payment };

/**
 * The single place that turns a verified Paystack transaction into real platform
 * state (confirmed booking / active subscription / receipt). Called from BOTH the
 * Paystack webhook and the client-redirect callback page, since either might fire
 * first. Idempotency is enforced by the `status <> 'success'` guard on the UPDATE:
 * whichever caller wins the race performs the one-time side effects below; the
 * second caller gets zero rows back from the UPDATE and treats it as a no-op.
 *
 * Uses the service-role client because payments/subscriptions/receipts/notifications
 * have no client-facing write policies for these transitions -- this function IS
 * the trusted, privileged writer.
 */
export async function processVerifiedPayment(
  verified: PaystackVerifyResponse["data"],
): Promise<ProcessPaymentResult> {
  const admin = createAdminClient();

  const { data: updatedRows, error: updateError } = await admin
    .from("payments")
    .update({
      status: verified.status === "success" ? "success" : "failed",
      verified_at: new Date().toISOString(),
      paystack_raw_response: verified as unknown as Database["public"]["Tables"]["payments"]["Row"]["paystack_raw_response"],
    })
    .eq("paystack_reference", verified.reference)
    .neq("status", "success")
    .select("*")
    .maybeSingle();

  if (updateError) throw updateError;

  if (!updatedRows) {
    // Either already processed, or the reference doesn't exist (shouldn't happen).
    const { data: existing, error } = await admin
      .from("payments")
      .select("*")
      .eq("paystack_reference", verified.reference)
      .single();
    if (error) throw error;
    return { alreadyProcessed: true, payment: existing };
  }

  const payment = updatedRows;

  if (verified.status !== "success") {
    return { alreadyProcessed: false, payment };
  }

  if (payment.type === "session" && payment.booking_id) {
    await handleSessionPaymentSuccess(admin, payment);
  } else if (payment.type === "student_subscription" || payment.type === "teacher_subscription") {
    await handleSubscriptionPaymentSuccess(admin, payment);
  }

  return { alreadyProcessed: false, payment };
}

async function handleSessionPaymentSuccess(
  admin: ReturnType<typeof createAdminClient>,
  payment: Payment,
) {
  const { data: booking } = await admin
    .from("bookings")
    .update({ status: "confirmed" })
    .eq("id", payment.booking_id!)
    .select("*")
    .single();

  if (!booking) return;

  const { data: receipt } = await admin
    .from("receipts")
    .insert({
      payment_id: payment.id,
      payer_id: booking.student_id,
      teacher_id: booking.teacher_id,
      type: "session",
      amount_kobo: payment.amount_kobo,
    })
    .select("*")
    .single();

  await admin.from("notifications").insert([
    {
      user_id: booking.student_id,
      type: "booking_confirmed",
      title: "Booking confirmed",
      body: `Your session on ${booking.start_time} is confirmed.`,
    },
    {
      user_id: booking.teacher_id,
      type: "booking_confirmed",
      title: "New booking",
      body: `You have a new confirmed session on ${booking.start_time}.`,
    },
  ]);

  const { data: participants } = await admin
    .from("profiles")
    .select("id, full_name, email")
    .in("id", [booking.student_id, booking.teacher_id]);

  const student = participants?.find((p) => p.id === booking.student_id);
  const teacher = participants?.find((p) => p.id === booking.teacher_id);
  const whenFormatted = dayjs(booking.start_time).format("dddd, MMMM D [at] h:mm A");
  const amountFormatted = formatKobo(payment.amount_kobo);

  if (student && teacher) {
    await sendBookingConfirmationEmail(student.email, teacher.full_name, whenFormatted, amountFormatted);
    if (receipt) await sendSessionReceiptEmail(student.email, receipt.receipt_number, amountFormatted);
  }
}

async function handleSubscriptionPaymentSuccess(
  admin: ReturnType<typeof createAdminClient>,
  payment: Payment,
) {
  const subscriptionType = payment.type === "student_subscription" ? "student" : "teacher";
  const periodDays = await getSubscriptionPeriodDays();

  const { data: existing } = await admin
    .from("subscriptions")
    .select("*")
    .eq("user_id", payment.payer_id)
    .eq("type", subscriptionType)
    .order("current_period_end", { ascending: false })
    .limit(1)
    .maybeSingle();

  const now = dayjs();
  const start = existing && dayjs(existing.current_period_end).isAfter(now) ? dayjs(existing.current_period_end) : now;
  const end = start.add(periodDays, "day");

  await admin.from("subscriptions").insert({
    user_id: payment.payer_id,
    type: subscriptionType,
    payment_id: payment.id,
    current_period_start: start.toISOString(),
    current_period_end: end.toISOString(),
  });

  await admin.from("receipts").insert({
    payment_id: payment.id,
    payer_id: payment.payer_id,
    teacher_id: null,
    type: payment.type,
    amount_kobo: payment.amount_kobo,
  });

  await admin.from("notifications").insert({
    user_id: payment.payer_id,
    type: "subscription_confirmed",
    title: "Subscription active",
    body: `Your subscription is active until ${end.format("MMMM D, YYYY")}.`,
  });

  const { data: payer } = await admin.from("profiles").select("email").eq("id", payment.payer_id).single();
  if (payer) {
    await sendSubscriptionConfirmationEmail(payer.email, formatKobo(payment.amount_kobo), end.format("MMMM D, YYYY"));
  }
}
