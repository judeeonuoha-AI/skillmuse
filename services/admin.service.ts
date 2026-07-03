import { createClient } from "@/services/supabase/server";

export async function getAdminStats() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("admin_dashboard_stats").select("*").single();
  if (error) throw error;
  return data;
}

export async function getPendingTeachers() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teacher_profiles")
    .select("*, profile:profiles!teacher_profiles_teacher_id_fkey(full_name, email, created_at)")
    .eq("is_approved", false)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

export async function getAllTeachers() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teacher_profiles")
    .select("*, profile:profiles!teacher_profiles_teacher_id_fkey(full_name, email, is_suspended)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getAllStudents() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getAllSubscriptions() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("*, user:profiles!subscriptions_user_id_fkey(full_name, email, role)")
    .order("current_period_end", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data;
}

export async function getAllBookingsAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "*, student:profiles!bookings_student_id_fkey(full_name), teacher:profiles!bookings_teacher_id_fkey(full_name)",
    )
    .order("start_time", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data;
}

export async function getAllPaymentsAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("*, payer:profiles!payments_payer_id_fkey(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data;
}
