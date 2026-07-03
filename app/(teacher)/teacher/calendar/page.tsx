import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getTeacherAvailability } from "@/services/teachers.service";
import { getTeacherActiveBookings, getTeacherBookings } from "@/services/bookings.service";
import { computeAvailableSlots } from "@/utils/slots";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingListItem } from "@/components/booking/booking-list-item";
import { RescheduleDialog } from "@/components/booking/reschedule-dialog";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Calendar" };

export default async function TeacherCalendarPage() {
  const profile = await requireProfile("teacher");
  const [rules, activeBookings, grouped] = await Promise.all([
    getTeacherAvailability(profile.id),
    getTeacherActiveBookings(profile.id, dayjs().toISOString()),
    getTeacherBookings(profile.id),
  ]);

  const availableSlots = computeAvailableSlots({ rules, bookings: activeBookings, durationHours: 1 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
        <p className="text-muted-foreground">Your availability, bookings, and session history.</p>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="available">Available</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-3">
          {availableSlots.length === 0 ? (
            <p className="text-muted-foreground">No open slots. Add availability windows to get booked.</p>
          ) : (
            availableSlots.map((day) => (
              <div key={day.date} className="rounded-lg border border-border p-4">
                <p className="mb-2 font-medium">{dayjs(day.date).format("dddd, MMMM D")}</p>
                <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                  {day.slots.map((slot) => (
                    <span key={slot.start} className="rounded-md bg-muted px-2 py-1">
                      {dayjs(slot.start).format("h:mm A")}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-3">
          {grouped.upcoming.length === 0 ? (
            <p className="text-muted-foreground">No upcoming sessions.</p>
          ) : (
            grouped.upcoming.map((booking) => {
              const rescheduleSlots = computeAvailableSlots({
                rules,
                bookings: activeBookings.filter((b) => b.id !== booking.id),
                durationHours: booking.duration_hours,
              });
              return (
                <div key={booking.id} className="space-y-2">
                  <BookingListItem booking={booking} showName="student" />
                  <RescheduleDialog bookingId={booking.id} slotsByDay={rescheduleSlots} />
                </div>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-3">
          {grouped.completed.length === 0 ? (
            <p className="text-muted-foreground">No completed sessions yet.</p>
          ) : (
            grouped.completed.map((booking) => (
              <BookingListItem key={booking.id} booking={booking} showName="student" />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
