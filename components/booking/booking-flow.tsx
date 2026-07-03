"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import dayjs from "@/lib/dayjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { createBookingIntent } from "@/actions/booking.actions";
import { initSessionPayment } from "@/actions/payment.actions";
import { formatKobo } from "@/utils/format";
import { SESSION_DURATIONS_HOURS } from "@/lib/constants";
import type { DaySlots } from "@/utils/slots";

export function BookingFlow({
  teacherId,
  hourlyRateKobo,
  slotsByDuration,
}: {
  teacherId: string;
  hourlyRateKobo: number;
  slotsByDuration: Record<1 | 2 | 3, DaySlots[]>;
}) {
  const [duration, setDuration] = useState<1 | 2 | 3>(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const days = slotsByDuration[duration];
  const activeDay = useMemo(
    () => days.find((d) => d.date === selectedDate) ?? days[0],
    [days, selectedDate],
  );

  const price = hourlyRateKobo * duration;

  async function handleConfirm() {
    if (!selectedSlot) return;
    setSubmitting(true);

    const bookingResult = await createBookingIntent({ teacherId, startTime: selectedSlot, durationHours: duration });
    if (!bookingResult.success) {
      setSubmitting(false);
      toast.error(bookingResult.error.message);
      return;
    }

    const paymentResult = await initSessionPayment(bookingResult.data.id);
    setSubmitting(false);

    if (!paymentResult.success) {
      toast.error(paymentResult.error.message);
      return;
    }

    window.location.href = paymentResult.data.authorizationUrl;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 font-medium">1. Choose duration</h2>
        <div className="flex gap-2">
          {SESSION_DURATIONS_HOURS.map((h) => (
            <Button
              key={h}
              type="button"
              variant={duration === h ? "default" : "outline"}
              onClick={() => {
                setDuration(h);
                setSelectedSlot(null);
              }}
            >
              {h} hour{h > 1 ? "s" : ""}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-2 font-medium">2. Choose a date</h2>
        {days.length === 0 ? (
          <p className="text-muted-foreground">No availability in the next few weeks for this duration.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {days.map((day) => (
              <Button
                key={day.date}
                type="button"
                variant={activeDay?.date === day.date ? "default" : "outline"}
                onClick={() => {
                  setSelectedDate(day.date);
                  setSelectedSlot(null);
                }}
              >
                {dayjs(day.date).format("ddd, MMM D")}
              </Button>
            ))}
          </div>
        )}
      </div>

      {activeDay ? (
        <div>
          <h2 className="mb-2 font-medium">3. Choose a time</h2>
          <div className="flex flex-wrap gap-2">
            {activeDay.slots.map((slot) => (
              <Button
                key={slot.start}
                type="button"
                variant={selectedSlot === slot.start ? "default" : "outline"}
                onClick={() => setSelectedSlot(slot.start)}
              >
                {dayjs(slot.start).format("h:mm A")}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      <Card className={cn(!selectedSlot && "opacity-60")}>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-2xl font-semibold">{formatKobo(price)}</p>
          </div>
          <Button size="lg" disabled={!selectedSlot || submitting} onClick={handleConfirm}>
            {submitting ? "Reserving..." : "Continue to payment"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
