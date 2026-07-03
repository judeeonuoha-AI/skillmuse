"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/services/supabase/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { actionError, type ActionResult } from "@/lib/errors";
import {
  signUpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  type SignUpInput,
  type LoginInput,
  type ForgotPasswordInput,
  type ResetPasswordInput,
} from "@/utils/validation/auth.schema";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function signUp(input: SignUpInput): Promise<ActionResult<{ email: string }>> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const ip = await clientIp();
  const rate = checkRateLimit(`signup:${ip}`, { maxAttempts: 5, windowMs: 15 * 60 * 1000 });
  if (!rate.allowed) {
    return {
      success: false,
      error: { code: "RATE_LIMITED", message: `Too many attempts. Try again in ${rate.retryAfterSeconds} seconds.` },
    };
  }

  const { fullName, email, password, role } = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, role },
      emailRedirectTo: `${siteUrl}/auth/callback`,
    },
  });

  if (error) {
    return { success: false, error: { code: "SIGNUP_FAILED", message: error.message } };
  }

  return { success: true, data: { email } };
}

export async function logIn(input: LoginInput): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const ip = await clientIp();
  const rate = checkRateLimit(`login:${ip}:${parsed.data.email}`, { maxAttempts: 8, windowMs: 15 * 60 * 1000 });
  if (!rate.allowed) {
    return {
      success: false,
      error: { code: "RATE_LIMITED", message: `Too many attempts. Try again in ${rate.retryAfterSeconds} seconds.` },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { success: false, error: { code: "LOGIN_FAILED", message: error.message } };
  }

  if (!data.user.email_confirmed_at) {
    return { success: true, data: { redirectTo: "/verify-email" } };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  const redirectTo =
    profile?.role === "admin" ? "/admin" : profile?.role === "teacher" ? "/teacher" : "/dashboard";

  return { success: true, data: { redirectTo } };
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function requestPasswordReset(
  input: ForgotPasswordInput,
): Promise<ActionResult<{ email: string }>> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const ip = await clientIp();
  const rate = checkRateLimit(`forgot:${ip}`, { maxAttempts: 5, windowMs: 15 * 60 * 1000 });
  if (!rate.allowed) {
    return {
      success: false,
      error: { code: "RATE_LIMITED", message: `Too many attempts. Try again in ${rate.retryAfterSeconds} seconds.` },
    };
  }

  const supabase = await createClient();
  // Always report success even if the email doesn't exist, to avoid leaking which
  // emails are registered.
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/reset-password`,
  });

  return { success: true, data: { email: parsed.data.email } };
}

export async function resetPassword(input: ResetPasswordInput): Promise<ActionResult<null>> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message ?? "Invalid input." } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return actionError(error, error.message);
  }

  return { success: true, data: null };
}

export async function resendVerificationEmail(email: string): Promise<ActionResult<null>> {
  const ip = await clientIp();
  const rate = checkRateLimit(`resend:${ip}:${email}`, { maxAttempts: 3, windowMs: 15 * 60 * 1000 });
  if (!rate.allowed) {
    return {
      success: false,
      error: { code: "RATE_LIMITED", message: `Too many attempts. Try again in ${rate.retryAfterSeconds} seconds.` },
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${siteUrl}/auth/callback` },
  });

  if (error) {
    return { success: false, error: { code: "RESEND_FAILED", message: error.message } };
  }

  return { success: true, data: null };
}
