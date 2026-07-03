import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TeacherCard } from "@/components/teachers/teacher-card";
import type { Database } from "@/types/database.types";

type TeacherListing = Database["public"]["Views"]["public_teacher_listings"]["Row"];

export function FeaturedTeachers({ teachers }: { teachers: TeacherListing[] }) {
  if (teachers.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">Featured Teachers</h2>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          Teachers are joining SkillMuse right now. Check back soon, or be one of the
          first creative teachers on the platform.
        </p>
        <Button className="mt-6" render={<Link href="/signup?role=teacher" />}>
          Become a Teacher
        </Button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-semibold tracking-tight">Featured Teachers</h2>
        <Link href="/teachers" className="text-sm font-medium text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {teachers.map((teacher) => (
          <TeacherCard key={teacher.teacher_id} teacher={teacher} />
        ))}
      </div>
    </section>
  );
}
