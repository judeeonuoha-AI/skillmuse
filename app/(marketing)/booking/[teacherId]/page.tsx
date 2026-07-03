import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicTeacherListing, getTeacherAvailability } from "@/services/teachers.service";
import { getTeacherActiveBookings } from "@/services/bookings.service";
import { computeAvailableSlots } from "@/utils/slots";
import { BookingFlow } from "@/components/booking/booking-flow";
import { formatKobo } from "@/utils/format";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Book a session" };

type Params = { teacherId: string };

export default async function BookingPage({ params }: { params: Promise<Params> }) {
  const { teacherId } = await params;
  const teacher = await getPublicTeacherListing(teacherId);
  if (!teacher) notFound();

  const [rules, bookings] = await Promise.all([
    getTeacherAvailability(teacherId),
    getTeacherActiveBookings(teacherId, dayjs().toISOString()),
  ]);

  const slotsByDuration = {
    1: computeAvailableSlots({ rules, bookings, durationHours: 1 }),
    2: computeAvailableSlots({ rules, bookings, durationHours: 2 }),
    3: computeAvailableSlots({ rules, bookings, durationHours: 3 }),
  } as const;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Book a session with {teacher.full_name}</h1>
        <p className="text-muted-foreground">{formatKobo(teacher.hourly_rate_kobo)}/hour</p>
      </div>
      <BookingFlow
        teacherId={teacherId}
        hourlyRateKobo={teacher.hourly_rate_kobo}
        slotsByDuration={slotsByDuration}
      />
    </div>
  );
}
