import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/services/supabase/server";
import { sendWelcomeEmail } from "@/lib/resend";

/**
 * Handles the redirect Supabase Auth sends the user to after they click the
 * verification link (or a magic link) in their email. Exchanges the one-time
 * `code` for a real session, then routes them to the right dashboard.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=verification_failed`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, welcomed_at")
    .eq("id", data.user.id)
    .single();

  if (profile && !profile.welcomed_at) {
    await supabase
      .from("profiles")
      .update({ welcomed_at: new Date().toISOString() })
      .eq("id", data.user.id);
    await sendWelcomeEmail(data.user.email!, profile.full_name);
  }

  const destination =
    profile?.role === "admin" ? "/admin" : profile?.role === "teacher" ? "/teacher" : "/dashboard";

  return NextResponse.redirect(`${origin}${destination}`);
}
