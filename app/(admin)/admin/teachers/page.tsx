import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getPendingTeachers, getAllTeachers } from "@/services/admin.service";
import { ApproveTeacherButton } from "@/components/admin/approve-teacher-button";
import { SuspendUserButton } from "@/components/admin/suspend-user-button";
import { Badge } from "@/components/ui/badge";
import { formatKobo } from "@/utils/format";

export const metadata: Metadata = { title: "Manage teachers" };

export default async function AdminTeachersPage() {
  await requireProfile("admin");
  const [pending, all] = await Promise.all([getPendingTeachers(), getAllTeachers()]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Manage teachers</h1>
        <p className="text-muted-foreground">Approve new teachers and manage existing ones.</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-medium">Pending approval ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-muted-foreground">No teachers awaiting approval.</p>
        ) : (
          pending.map((tp) => (
            <div key={tp.teacher_id} className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="font-medium">{tp.profile?.full_name}</p>
                <p className="text-sm text-muted-foreground">{tp.profile?.email}</p>
              </div>
              <ApproveTeacherButton teacherId={tp.teacher_id} />
            </div>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">All teachers ({all.length})</h2>
        <div className="space-y-2">
          {all.map((tp) => (
            <div key={tp.teacher_id} className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="font-medium">{tp.profile?.full_name}</p>
                <p className="text-sm text-muted-foreground">
                  {tp.profile?.email} · {tp.hourly_rate_kobo ? formatKobo(tp.hourly_rate_kobo) + "/hr" : "No rate set"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={tp.is_approved ? "default" : "secondary"}>
                  {tp.is_approved ? "Approved" : "Pending"}
                </Badge>
                {tp.profile?.is_suspended ? <Badge variant="destructive">Suspended</Badge> : null}
                <SuspendUserButton userId={tp.teacher_id} isSuspended={Boolean(tp.profile?.is_suspended)} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
