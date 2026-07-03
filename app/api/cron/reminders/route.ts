import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/services/supabase/admin";
import { sendBookingReminderEmail } from "@/lib/resend";
import dayjs from "@/lib/dayjs";

/**
 * Single daily job (see vercel.json) that handles everything time-based on the
 * free tier's once-a-day cron budget: 24h booking reminders, marking bookings
 * completed once their end_time has passed, and subscription-expiry notices.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const now = dayjs();

  // 1. Send 24h reminders for confirmed bookings starting in the next 24-25 hours.
  const { data: upcoming } = await admin
    .from("bookings")
    .select("*, student:profiles!bookings_student_id_fkey(email), teacher:profiles!bookings_teacher_id_fkey(full_name)")
    .eq("status", "confirmed")
    .is("reminder_sent_at", null)
    .gte("start_time", now.add(24, "hour").toISOString())
    .lte("start_time", now.add(25, "hour").toISOString());

  for (const booking of upcoming ?? []) {
    if (booking.student?.email && booking.teacher?.full_name) {
      await sendBookingReminderEmail(
        booking.student.email,
        booking.teacher.full_name,
        dayjs(booking.start_time).format("dddd, MMMM D [at] h:mm A"),
      );
    }
    await admin.from("bookings").update({ reminder_sent_at: now.toISOString() }).eq("id", booking.id);
  }

  // 2. Mark confirmed bookings as completed once their end_time has passed.
  const { data: completed } = await admin
    .from("bookings")
    .update({ status: "completed" })
    .eq("status", "confirmed")
    .lt("end_time", now.toISOString())
    .select("id");

  // 3. Notify users whose subscription expires within the next 24-48 hours.
  const { data: expiring } = await admin
    .from("subscriptions")
    .select("*")
    .gte("current_period_end", now.add(24, "hour").toISOString())
    .lte("current_period_end", now.add(48, "hour").toISOString());

  for (const sub of expiring ?? []) {
    const { data: recent } = await admin
      .from("notifications")
      .select("id")
      .eq("user_id", sub.user_id)
      .eq("type", "subscription_expiring")
      .gte("created_at", now.subtract(2, "day").toISOString())
      .maybeSingle();

    if (!recent) {
      await admin.from("notifications").insert({
        user_id: sub.user_id,
        type: "subscription_expiring",
        title: "Subscription expiring soon",
        body: `Your subscription expires on ${dayjs(sub.current_period_end).format("MMMM D, YYYY")}. Renew to keep access.`,
      });
    }
  }

  return NextResponse.json({
    remindersSent: upcoming?.length ?? 0,
    bookingsCompleted: completed?.length ?? 0,
    expiryNoticesChecked: expiring?.length ?? 0,
  });
}
