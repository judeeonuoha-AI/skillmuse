import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getTeacherStudents } from "@/services/bookings.service";

export const metadata: Metadata = { title: "Students" };

export default async function TeacherStudentsPage() {
  const profile = await requireProfile("teacher");
  const students = await getTeacherStudents(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Students</h1>
        <p className="text-muted-foreground">Everyone you&apos;ve taught on SkillMuse.</p>
      </div>

      {students.length === 0 ? (
        <p className="text-muted-foreground">No students yet.</p>
      ) : (
        <div className="space-y-2">
          {students.map((s) => (
            <div key={s.studentId} className="flex items-center justify-between rounded-lg border border-border p-4">
              <p className="font-medium">{s.fullName}</p>
              <span className="text-sm text-muted-foreground">
                {s.sessionCount} session{s.sessionCount === 1 ? "" : "s"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
