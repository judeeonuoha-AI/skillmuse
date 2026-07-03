import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Database } from "@/types/database.types";

type Review = Database["public"]["Tables"]["reviews"]["Row"] & {
  student?: { full_name: string } | null;
  teacher?: { full_name: string } | null;
};

export function Testimonials({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight">What Students Are Saying</h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <Card key={review.id}>
            <CardContent className="space-y-2">
              <div className="flex gap-1 text-accent">
                {Array.from({ length: review.rating }, (_, i) => (
                  <Star key={i} className="size-4 fill-accent" />
                ))}
              </div>
              <p className="text-sm">{review.comment}</p>
              <p className="text-sm font-medium text-muted-foreground">
                {review.student?.full_name} on {review.teacher?.full_name}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
