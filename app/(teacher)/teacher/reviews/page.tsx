import type { Metadata } from "next";
import { Star } from "lucide-react";
import { requireProfile } from "@/services/profile.service";
import { getTeacherReviews, getOwnTeacherProfile } from "@/services/teachers.service";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Reviews" };

export default async function TeacherReviewsPage() {
  const profile = await requireProfile("teacher");
  const [reviews, teacherProfile] = await Promise.all([
    getTeacherReviews(profile.id),
    getOwnTeacherProfile(profile.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
        {teacherProfile?.average_rating ? (
          <p className="text-muted-foreground">
            Average rating: {teacherProfile.average_rating.toFixed(1)} ({teacherProfile.rating_count} review
            {teacherProfile.rating_count === 1 ? "" : "s"})
          </p>
        ) : (
          <p className="text-muted-foreground">No reviews yet.</p>
        )}
      </div>

      <div className="space-y-3">
        {reviews.map((review) => (
          <div key={review.id} className="rounded-lg border border-border p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-accent">
                {Array.from({ length: review.rating }, (_, i) => (
                  <Star key={i} className="size-4 fill-accent" />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">{dayjs(review.created_at).format("MMM D, YYYY")}</span>
            </div>
            {review.comment ? <p className="mt-1 text-sm">{review.comment}</p> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
