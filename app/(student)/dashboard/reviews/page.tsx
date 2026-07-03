import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getStudentReviews, getReviewableBookings } from "@/services/reviews.service";
import { ReviewForm } from "@/components/forms/review-form";
import { Star } from "lucide-react";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "My reviews" };

export default async function StudentReviewsPage() {
  const profile = await requireProfile("student");
  const [reviewable, reviews] = await Promise.all([
    getReviewableBookings(profile.id),
    getStudentReviews(profile.id),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My reviews</h1>
        <p className="text-muted-foreground">Share feedback on your completed sessions.</p>
      </div>

      {reviewable.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-medium">Awaiting your review</h2>
          {reviewable.map((booking) => (
            <ReviewForm key={booking.id} bookingId={booking.id} teacherName={booking.teacher?.full_name ?? "your teacher"} />
          ))}
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="font-medium">Reviews you&apos;ve written</h2>
        {reviews.length === 0 ? (
          <p className="text-muted-foreground">You haven&apos;t written any reviews yet.</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="rounded-lg border border-border p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium">{review.teacher?.full_name}</p>
                <span className="text-sm text-muted-foreground">{dayjs(review.created_at).format("MMM D, YYYY")}</span>
              </div>
              <div className="my-1 flex items-center gap-1 text-accent">
                {Array.from({ length: review.rating }, (_, i) => (
                  <Star key={i} className="size-4 fill-accent" />
                ))}
              </div>
              {review.comment ? <p className="text-sm text-muted-foreground">{review.comment}</p> : null}
            </div>
          ))
        )}
      </section>
    </div>
  );
}
