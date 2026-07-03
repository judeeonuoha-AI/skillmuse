"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import dayjs from "@/lib/dayjs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { rescheduleBooking } from "@/actions/booking.actions";
import type { DaySlots } from "@/utils/slots";

export function RescheduleDialog({ bookingId, slotsByDay }: { bookingId: string; slotsByDay: DaySlots[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(slotsByDay[0]?.date ?? null);

  const activeDay = slotsByDay.find((d) => d.date === selectedDate) ?? slotsByDay[0];

  async function handlePick(startTime: string) {
    setSubmitting(true);
    const result = await rescheduleBooking({ bookingId, newStartTime: startTime });
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Session rescheduled.");
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Reschedule</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reschedule session</DialogTitle>
        </DialogHeader>

        {slotsByDay.length === 0 ? (
          <p className="text-muted-foreground text-sm">No other available slots to reschedule into.</p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {slotsByDay.map((day) => (
                <Button
                  key={day.date}
                  type="button"
                  size="sm"
                  variant={activeDay?.date === day.date ? "default" : "outline"}
                  onClick={() => setSelectedDate(day.date)}
                >
                  {dayjs(day.date).format("ddd, MMM D")}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {activeDay?.slots.map((slot) => (
                <Button
                  key={slot.start}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handlePick(slot.start)}
                >
                  {dayjs(slot.start).format("h:mm A")}
                </Button>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
