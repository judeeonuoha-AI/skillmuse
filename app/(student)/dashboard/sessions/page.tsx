import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getStudentBookings } from "@/services/bookings.service";
import { BookingListItem } from "@/components/booking/booking-list-item";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = { title: "My sessions" };

export default async function StudentSessionsPage() {
  const profile = await requireProfile("student");
  const { upcoming, completed, past } = await getStudentBookings(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My sessions</h1>
        <p className="text-muted-foreground">Manage your upcoming and past sessions.</p>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-3">
          {upcoming.length === 0 ? (
            <p className="text-muted-foreground">No upcoming sessions. Find a teacher to get started.</p>
          ) : (
            upcoming.map((b) => <BookingListItem key={b.id} booking={b} showName="teacher" />)
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-3">
          {completed.length === 0 ? (
            <p className="text-muted-foreground">No completed sessions yet.</p>
          ) : (
            completed.map((b) => <BookingListItem key={b.id} booking={b} showName="teacher" />)
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-3">
          {past.length === 0 ? (
            <p className="text-muted-foreground">Nothing here yet.</p>
          ) : (
            past.map((b) => <BookingListItem key={b.id} booking={b} showName="teacher" />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
