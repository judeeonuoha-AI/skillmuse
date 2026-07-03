import { requireProfile } from "@/services/profile.service";
import { getTeacherBookings } from "@/services/bookings.service";
import { BookingListItem } from "@/components/booking/booking-list-item";

export default async function TeacherTodayPage() {
  const profile = await requireProfile("teacher");
  const { today } = await getTeacherBookings(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back, {profile.full_name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">Here&apos;s today&apos;s schedule.</p>
      </div>

      {today.length === 0 ? (
        <p className="text-muted-foreground">No sessions scheduled for today.</p>
      ) : (
        <div className="space-y-3">
          {today.map((booking) => (
            <BookingListItem key={booking.id} booking={booking} showName="student" />
          ))}
        </div>
      )}
    </div>
  );
}
