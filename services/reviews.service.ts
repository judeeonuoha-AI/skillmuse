import { createClient } from "@/services/supabase/server";

/** Real reviews with a written comment, for the landing page testimonials section
 * -- which is intentionally hidden entirely until real students have left feedback. */
export async function getTestimonials(limit = 6) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*, student:profiles!reviews_student_id_fkey(full_name), teacher:profiles!reviews_teacher_id_fkey(full_name)")
    .not("comment", "is", null)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

export async function getStudentReviews(studentId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*, teacher:profiles!reviews_teacher_id_fkey(full_name)")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/** Completed bookings the student hasn't reviewed yet. */
export async function getReviewableBookings(studentId: string) {
  const supabase = await createClient();
  const { data: completed, error } = await supabase
    .from("bookings")
    .select("*, teacher:profiles!bookings_teacher_id_fkey(full_name)")
    .eq("student_id", studentId)
    .eq("status", "completed")
    .order("start_time", { ascending: false });
  if (error) throw error;

  const { data: reviewed } = await supabase.from("reviews").select("booking_id").eq("student_id", studentId);
  const reviewedIds = new Set((reviewed ?? []).map((r) => r.booking_id));

  return completed.filter((b) => !reviewedIds.has(b.id));
}
