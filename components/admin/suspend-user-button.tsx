"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setUserSuspended } from "@/actions/admin.actions";

export function SuspendUserButton({ userId, isSuspended }: { userId: string; isSuspended: boolean }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleClick() {
    setSubmitting(true);
    const result = await setUserSuspended(userId, !isSuspended);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success(isSuspended ? "User unsuspended." : "User suspended.");
    router.refresh();
  }

  return (
    <Button size="sm" variant={isSuspended ? "outline" : "destructive"} onClick={handleClick} disabled={submitting}>
      {isSuspended ? "Unsuspend" : "Suspend"}
    </Button>
  );
}
