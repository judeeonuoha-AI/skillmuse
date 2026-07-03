import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getAllBookingsAdmin } from "@/services/admin.service";
import { Badge } from "@/components/ui/badge";
import { formatKobo } from "@/utils/format";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Bookings" };

export default async function AdminBookingsPage() {
  await requireProfile("admin");
  const bookings = await getAllBookingsAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
        <p className="text-muted-foreground">Most recent 100 bookings.</p>
      </div>

      {bookings.length === 0 ? (
        <p className="text-muted-foreground">No bookings yet.</p>
      ) : (
        <div className="space-y-2">
          {bookings.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="font-medium">
                  {b.student?.full_name} &rarr; {b.teacher?.full_name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {dayjs(b.start_time).format("MMM D, YYYY h:mm A")} · {b.duration_hours}h
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-medium">{formatKobo(b.price_kobo)}</span>
                <Badge
                  variant={b.status === "confirmed" ? "default" : b.status === "completed" ? "secondary" : "outline"}
                >
                  {b.status.replace("_", " ")}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
