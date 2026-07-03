import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getSavedTeachers } from "@/services/saved-teachers.service";
import { TeacherCard } from "@/components/teachers/teacher-card";

export const metadata: Metadata = { title: "Saved teachers" };

export default async function SavedTeachersPage() {
  const profile = await requireProfile("student");
  const teachers = await getSavedTeachers(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Saved teachers</h1>
        <p className="text-muted-foreground">Teachers you&apos;ve bookmarked for later.</p>
      </div>

      {teachers.length === 0 ? (
        <p className="text-muted-foreground">You haven&apos;t saved any teachers yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher) => (
            <TeacherCard key={teacher.teacher_id} teacher={teacher} />
          ))}
        </div>
      )}
    </div>
  );
}
