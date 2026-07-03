"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { resendVerificationEmail } from "@/actions/auth.actions";

export function ResendVerificationButton() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const [submitting, setSubmitting] = useState(false);

  if (!email) return null;

  async function handleResend() {
    setSubmitting(true);
    const result = await resendVerificationEmail(email!);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Verification email resent.");
  }

  return (
    <Button variant="outline" onClick={handleResend} disabled={submitting}>
      {submitting ? "Sending..." : "Resend verification email"}
    </Button>
  );
}
