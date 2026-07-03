import { createClient } from "@/services/supabase/server";
import { PENDING_BOOKING_EXPIRY_MINUTES } from "@/lib/constants";
import dayjs from "@/lib/dayjs";

/**
 * Bookings that currently occupy a teacher's calendar: confirmed bookings, plus
 * pending_payment bookings that haven't expired yet (see PENDING_BOOKING_EXPIRY_MINUTES).
 * Older pending_payment rows are treated as abandoned and excluded here, opportunistically
 * freeing the slot without needing a separate cleanup cron.
 */
export async function getTeacherActiveBookings(teacherId: string, fromIso?: string) {
  const supabase = await createClient();
  const cutoff = dayjs().subtract(PENDING_BOOKING_EXPIRY_MINUTES, "minute").toISOString();

  let query = supabase
    .from("bookings")
    .select("*")
    .eq("teacher_id", teacherId)
    .or(`status.eq.confirmed,and(status.eq.pending_payment,created_at.gt.${cutoff})`);

  if (fromIso) {
    query = query.gte("start_time", fromIso);
  }

  const { data, error } = await query.order("start_time");
  if (error) throw error;
  return data;
}

export async function getStudentBookings(studentId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, teacher:profiles!bookings_teacher_id_fkey(full_name)")
    .eq("student_id", studentId)
    .order("start_time", { ascending: false });
  if (error) throw error;

  const now = dayjs();
  return {
    upcoming: data.filter((b) => b.status === "confirmed" && dayjs(b.start_time).isAfter(now)),
    completed: data.filter((b) => b.status === "completed"),
    past: data.filter(
      (b) => (b.status === "confirmed" || b.status === "cancelled") && dayjs(b.end_time).isBefore(now),
    ),
    pendingPayment: data.filter((b) => b.status === "pending_payment"),
  };
}

export async function getTeacherBookings(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, student:profiles!bookings_student_id_fkey(full_name)")
    .eq("teacher_id", teacherId)
    .order("start_time", { ascending: false });
  if (error) throw error;

  const now = dayjs();
  return {
    today: data.filter((b) => b.status === "confirmed" && dayjs(b.start_time).isSame(now, "day")),
    upcoming: data.filter((b) => b.status === "confirmed" && dayjs(b.start_time).isAfter(now)),
    completed: data.filter((b) => b.status === "completed"),
    all: data,
  };
}

export async function getBookingById(bookingId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "*, teacher:profiles!bookings_teacher_id_fkey(full_name), student:profiles!bookings_student_id_fkey(full_name)",
    )
    .eq("id", bookingId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getTeacherStudents(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("student_id, status, student:profiles!bookings_student_id_fkey(full_name)")
    .eq("teacher_id", teacherId)
    .in("status", ["confirmed", "completed"]);
  if (error) throw error;

  const byStudent = new Map<string, { studentId: string; fullName: string; sessionCount: number }>();
  for (const row of data) {
    const existing = byStudent.get(row.student_id);
    if (existing) {
      existing.sessionCount += 1;
    } else {
      byStudent.set(row.student_id, {
        studentId: row.student_id,
        fullName: row.student?.full_name ?? "—",
        sessionCount: 1,
      });
    }
  }
  return Array.from(byStudent.values()).sort((a, b) => b.sessionCount - a.sessionCount);
}

export async function getRescheduleCountThisMonth(teacherId: string, studentId: string) {
  const supabase = await createClient();
  const month = dayjs().startOf("month").format("YYYY-MM-DD");
  const { count, error } = await supabase
    .from("booking_reschedules")
    .select("*", { count: "exact", head: true })
    .eq("teacher_id", teacherId)
    .eq("student_id", studentId)
    .eq("reschedule_month", month);
  if (error) throw error;
  return count ?? 0;
}
