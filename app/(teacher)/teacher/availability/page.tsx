import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getTeacherAvailability } from "@/services/teachers.service";
import { AvailabilityEditor } from "@/components/booking/availability-editor";

export const metadata: Metadata = { title: "Weekly availability" };

export default async function TeacherAvailabilityPage() {
  const profile = await requireProfile("teacher");
  const rules = await getTeacherAvailability(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Weekly availability</h1>
        <p className="text-muted-foreground">
          Set the times you&apos;re available each week. Students can only book within
          these windows.
        </p>
      </div>

      <AvailabilityEditor
        initialRules={rules.map((r) => ({
          dayOfWeek: r.day_of_week,
          startTime: r.start_time.slice(0, 5),
          endTime: r.end_time.slice(0, 5),
        }))}
      />
    </div>
  );
}
