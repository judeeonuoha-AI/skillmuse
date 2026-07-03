import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Star } from "lucide-react";
import { getPublicTeacherListing, getTeacherAvailability, getTeacherReviews } from "@/services/teachers.service";
import { isTeacherSaved } from "@/services/saved-teachers.service";
import { SaveTeacherButton } from "@/components/teachers/save-teacher-button";
import { createClient } from "@/services/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatKobo } from "@/utils/format";

type Params = { teacherId: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { teacherId } = await params;
  const teacher = await getPublicTeacherListing(teacherId);
  if (!teacher) return { title: "Teacher not found" };
  return {
    title: teacher.full_name,
    description: teacher.bio?.slice(0, 160),
  };
}

export default async function TeacherProfilePage({ params }: { params: Promise<Params> }) {
  const { teacherId } = await params;
  const teacher = await getPublicTeacherListing(teacherId);
  if (!teacher) notFound();

  const [availability, reviews] = await Promise.all([
    getTeacherAvailability(teacherId),
    getTeacherReviews(teacherId),
  ]);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let saved = false;
  let isStudent = false;
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    isStudent = profile?.role === "student";
    if (isStudent) saved = await isTeacherSaved(user.id, teacherId);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{teacher.full_name}</h1>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {teacher.category_names.map((name) => (
                <Badge key={name} variant="secondary">
                  {name}
                </Badge>
              ))}
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold text-primary">{formatKobo(teacher.hourly_rate_kobo)}</p>
            <p className="text-sm text-muted-foreground">per hour</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {teacher.average_rating ? (
            <span className="flex items-center gap-1">
              <Star className="size-4 fill-accent text-accent" />
              {teacher.average_rating.toFixed(1)} ({teacher.rating_count} review
              {teacher.rating_count === 1 ? "" : "s"})
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
          <span>{teacher.completed_sessions_count} sessions completed</span>
          <span>{teacher.years_experience ?? 0} years experience</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button size="lg" render={<Link href={`/booking/${teacher.teacher_id}`} />}>
            Book a session
          </Button>
          {isStudent ? <SaveTeacherButton teacherId={teacher.teacher_id} initiallySaved={saved} /> : null}
        </div>
      </div>

      {teacher.bio ? (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">About</h2>
          <p className="whitespace-pre-line text-muted-foreground">{teacher.bio}</p>
        </section>
      ) : null}

      {teacher.skills?.length ? (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {teacher.skills.map((skill) => (
              <Badge key={skill} variant="outline">
                {skill}
              </Badge>
            ))}
          </div>
        </section>
      ) : null}

      {teacher.languages?.length ? (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Languages</h2>
          <p className="text-muted-foreground">{teacher.languages.join(", ")}</p>
        </section>
      ) : null}

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Links</h2>
        <div className="flex flex-wrap gap-4 text-sm">
          {teacher.portfolio_url ? (
            <a href={teacher.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Portfolio
            </a>
          ) : null}
          {teacher.linkedin_url ? (
            <a href={teacher.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              LinkedIn
            </a>
          ) : null}
          {teacher.behance_url ? (
            <a href={teacher.behance_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Behance
            </a>
          ) : null}
          {teacher.dribbble_url ? (
            <a href={teacher.dribbble_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Dribbble
            </a>
          ) : null}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Weekly availability</h2>
        {availability.length === 0 ? (
          <p className="text-muted-foreground">No availability configured yet.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {availability.map((rule) => (
              <li key={rule.id} className="rounded-md border border-border px-3 py-2 text-sm">
                <span className="font-medium">{rule.dayName}</span>{" "}
                <span className="text-muted-foreground">
                  {rule.start_time.slice(0, 5)} - {rule.end_time.slice(0, 5)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-muted-foreground">No reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="space-y-1">
                  <div className="flex items-center gap-1 text-accent">
                    {Array.from({ length: review.rating }, (_, i) => (
                      <Star key={i} className="size-4 fill-accent" />
                    ))}
                  </div>
                  {review.comment ? <p className="text-sm">{review.comment}</p> : null}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
