"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toggleSavedTeacher } from "@/actions/saved-teacher.actions";

export function SaveTeacherButton({ teacherId, initiallySaved }: { teacherId: string; initiallySaved: boolean }) {
  const [saved, setSaved] = useState(initiallySaved);
  const [submitting, setSubmitting] = useState(false);

  async function handleClick() {
    setSubmitting(true);
    const result = await toggleSavedTeacher(teacherId);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    setSaved(result.data.saved);
  }

  return (
    <Button variant="outline" onClick={handleClick} disabled={submitting}>
      <Heart className={cn("size-4", saved && "fill-destructive text-destructive")} />
      {saved ? "Saved" : "Save"}
    </Button>
  );
}
