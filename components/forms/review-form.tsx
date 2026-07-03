"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createReview } from "@/actions/review.actions";

export function ReviewForm({ bookingId, teacherName }: { bookingId: string; teacherName: string }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit() {
    if (rating === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    setSubmitting(true);
    const result = await createReview({ bookingId, rating: rating as 1 | 2 | 3 | 4 | 5, comment });
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    setSubmitted(true);
    toast.success("Review submitted.");
  }

  if (submitted) {
    return <p className="text-sm text-muted-foreground">Thanks for reviewing {teacherName}!</p>;
  }

  return (
    <div className="space-y-3 rounded-lg border border-border p-4">
      <p className="font-medium">Rate your session with {teacherName}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} star`}>
            <Star className={cn("size-6", value <= rating ? "fill-accent text-accent" : "text-muted-foreground")} />
          </button>
        ))}
      </div>
      <Textarea
        placeholder="Share your experience (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <Button onClick={handleSubmit} disabled={submitting}>
        {submitting ? "Submitting..." : "Submit review"}
      </Button>
    </div>
  );
}
