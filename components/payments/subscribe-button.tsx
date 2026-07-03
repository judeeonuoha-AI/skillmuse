"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { initSubscriptionPayment } from "@/actions/payment.actions";

export function SubscribeButton({
  type,
  label = "Subscribe",
}: {
  type: "student" | "teacher";
  label?: string;
}) {
  const [submitting, setSubmitting] = useState(false);

  async function handleClick() {
    setSubmitting(true);
    const result = await initSubscriptionPayment(type);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    window.location.href = result.data.authorizationUrl;
  }

  return (
    <Button onClick={handleClick} disabled={submitting}>
      {submitting ? "Redirecting to payment..." : label}
    </Button>
  );
}
