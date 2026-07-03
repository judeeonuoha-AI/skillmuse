import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getNotifications } from "@/services/notifications.service";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Notifications" };

export default async function StudentNotificationsPage() {
  const profile = await requireProfile("student");
  const notifications = await getNotifications(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
      </div>

      {notifications.length === 0 ? (
        <p className="text-muted-foreground">No notifications yet.</p>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n.id} className={`rounded-lg border border-border p-4 ${n.read_at ? "" : "bg-primary/5"}`}>
              <div className="flex items-center justify-between">
                <p className="font-medium">{n.title}</p>
                <span className="text-xs text-muted-foreground">{dayjs(n.created_at).format("MMM D, h:mm A")}</span>
              </div>
              {n.body ? <p className="text-sm text-muted-foreground">{n.body}</p> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
