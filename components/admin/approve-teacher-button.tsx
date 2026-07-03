"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { approveTeacher } from "@/actions/admin.actions";

export function ApproveTeacherButton({ teacherId }: { teacherId: string }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleClick() {
    setSubmitting(true);
    const result = await approveTeacher(teacherId);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Teacher approved.");
    router.refresh();
  }

  return (
    <Button size="sm" onClick={handleClick} disabled={submitting}>
      {submitting ? "Approving..." : "Approve"}
    </Button>
  );
}
