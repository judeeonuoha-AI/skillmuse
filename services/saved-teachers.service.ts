import { createClient } from "@/services/supabase/server";

export async function getSavedTeachers(studentId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_teachers")
    .select("teacher_id, created_at")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  if (data.length === 0) return [];

  const { data: listings, error: listingsError } = await supabase
    .from("public_teacher_listings")
    .select("*")
    .in(
      "teacher_id",
      data.map((d) => d.teacher_id),
    );
  if (listingsError) throw listingsError;
  return listings ?? [];
}

export async function isTeacherSaved(studentId: string, teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_teachers")
    .select("student_id")
    .eq("student_id", studentId)
    .eq("teacher_id", teacherId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}
