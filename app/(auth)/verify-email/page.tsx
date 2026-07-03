import type { Metadata } from "next";
import { Suspense } from "react";
import { ResendVerificationButton } from "@/components/forms/resend-verification-button";

export const metadata: Metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <div className="space-y-6 text-center">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Check your inbox</h1>
        <p className="text-sm text-muted-foreground">
          We&apos;ve sent you a verification link. Click it to activate your account -- you
          won&apos;t be able to access your dashboard until it&apos;s confirmed.
        </p>
      </div>
      <Suspense>
        <ResendVerificationButton />
      </Suspense>
    </div>
  );
}
