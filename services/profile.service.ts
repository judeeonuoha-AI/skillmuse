import { redirect } from "next/navigation";
import { createClient } from "@/services/supabase/server";
import type { Database } from "@/types/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

/**
 * Fetches the signed-in user's profile, redirecting if there isn't one.
 * Middleware already gates dashboard routes by role/verification; this is a
 * defense-in-depth re-check at the layout level for the specified role.
 */
export async function requireProfile(requiredRole?: Profile["role"]): Promise<Profile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();

  if (!profile) redirect("/login");
  if (requiredRole && profile.role !== requiredRole) {
    redirect(profile.role === "admin" ? "/admin" : profile.role === "teacher" ? "/teacher" : "/dashboard");
  }
  if (profile.is_suspended) redirect("/suspended");

  return profile;
}
