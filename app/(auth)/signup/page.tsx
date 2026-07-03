import type { Metadata } from "next";
import { SignupForm } from "@/components/forms/signup-form";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const defaultRole = role === "teacher" ? "teacher" : "student";

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          Join SkillMuse as a student or a teacher.
        </p>
      </div>
      <SignupForm defaultRole={defaultRole} />
    </div>
  );
}
