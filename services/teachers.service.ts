import { createClient } from "@/services/supabase/server";
import { DAY_NAMES } from "@/lib/constants";

export type TeacherSearchFilters = {
  name?: string;
  categoryId?: number;
  minRateKobo?: number;
  maxRateKobo?: number;
  minExperience?: number;
  language?: string;
  minRating?: number;
  dayOfWeek?: number;
  page?: number;
  pageSize?: number;
};

/**
 * Searches public_teacher_listings -- never query teacher_profiles directly for
 * public-facing listings, since the view is the single source of truth for
 * "is this teacher visible" (approved + verified + subscribed + profile complete).
 */
export async function searchTeachers(filters: TeacherSearchFilters) {
  const supabase = await createClient();
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from("public_teacher_listings").select("*", { count: "exact" });

  if (filters.name) {
    query = query.ilike("full_name", `%${filters.name}%`);
  }
  if (filters.categoryId) {
    query = query.contains("category_ids", [filters.categoryId]);
  }
  if (filters.minRateKobo) {
    query = query.gte("hourly_rate_kobo", filters.minRateKobo);
  }
  if (filters.maxRateKobo) {
    query = query.lte("hourly_rate_kobo", filters.maxRateKobo);
  }
  if (filters.minExperience) {
    query = query.gte("years_experience", filters.minExperience);
  }
  if (filters.language) {
    query = query.contains("languages", [filters.language]);
  }
  if (filters.minRating) {
    query = query.gte("average_rating", filters.minRating);
  }

  query = query.order("average_rating", { ascending: false, nullsFirst: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  let results = data ?? [];

  // Availability-by-day filtering happens as a second pass: it needs a join against
  // availability_rules that's awkward to express as a single Postgrest filter on a
  // view, and the teacher list per page is small (<= pageSize), so this is cheap.
  if (filters.dayOfWeek !== undefined) {
    const teacherIds = results.map((t) => t.teacher_id);
    if (teacherIds.length > 0) {
      const { data: rules } = await supabase
        .from("availability_rules")
        .select("teacher_id")
        .eq("day_of_week", filters.dayOfWeek)
        .eq("is_active", true)
        .in("teacher_id", teacherIds);
      const availableIds = new Set((rules ?? []).map((r) => r.teacher_id));
      results = results.filter((t) => availableIds.has(t.teacher_id));
    }
  }

  return { teachers: results, total: count ?? 0, page, pageSize };
}

export async function getFeaturedTeachers(limit = 6) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("public_teacher_listings")
    .select("*")
    .order("average_rating", { ascending: false, nullsFirst: false })
    .order("completed_sessions_count", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

export async function getPublicTeacherListing(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("public_teacher_listings")
    .select("*")
    .eq("teacher_id", teacherId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getTeacherAvailability(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("availability_rules")
    .select("*")
    .eq("teacher_id", teacherId)
    .eq("is_active", true)
    .order("day_of_week");
  if (error) throw error;
  return (data ?? []).map((rule) => ({ ...rule, dayName: DAY_NAMES[rule.day_of_week] }));
}

export async function getTeacherReviews(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("teacher_id", teacherId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/** Full teacher_profiles row for the owner (includes unapproved/incomplete state). */
export async function getOwnTeacherProfile(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teacher_profiles")
    .select("*")
    .eq("teacher_id", teacherId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getOwnTeacherCategoryIds(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("teacher_categories")
    .select("category_id")
    .eq("teacher_id", teacherId);
  if (error) throw error;
  return (data ?? []).map((row) => row.category_id);
}
