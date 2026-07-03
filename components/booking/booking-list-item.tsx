import dayjs from "@/lib/dayjs";
import { Badge } from "@/components/ui/badge";
import { formatKobo } from "@/utils/format";

type BookingWithCounterpart = {
  id: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  price_kobo: number;
  status: string;
  student?: { full_name: string } | null;
  teacher?: { full_name: string } | null;
};

export function BookingListItem({
  booking,
  showName,
}: {
  booking: BookingWithCounterpart;
  showName: "student" | "teacher";
}) {
  const name = showName === "student" ? booking.student?.full_name : booking.teacher?.full_name;

  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-4">
      <div>
        <p className="font-medium">{name ?? "—"}</p>
        <p className="text-sm text-muted-foreground">
          {dayjs(booking.start_time).format("ddd, MMM D · h:mm A")} - {dayjs(booking.end_time).format("h:mm A")}
          {" "}
          ({booking.duration_hours}h)
        </p>
      </div>
      <div className="text-right">
        <p className="font-medium">{formatKobo(booking.price_kobo)}</p>
        <Badge
          variant={
            booking.status === "confirmed" ? "default" : booking.status === "completed" ? "secondary" : "outline"
          }
        >
          {booking.status.replace("_", " ")}
        </Badge>
      </div>
    </div>
  );
}
