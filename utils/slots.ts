import dayjs from "@/lib/dayjs";
import { DEFAULT_TIMEZONE } from "@/lib/constants";

export type AvailabilityRuleLike = {
  day_of_week: number;
  start_time: string; // "HH:MM:SS"
  end_time: string; // "HH:MM:SS"
  timezone: string;
};

export type BookingLike = {
  start_time: string; // ISO
  end_time: string; // ISO
};

export type SlotOption = { start: string; end: string };

export type DaySlots = { date: string; slots: SlotOption[] };

/**
 * Computes bookable slots for display purposes only. This is NOT the safety net
 * against double-booking -- that's the database EXCLUDE constraint on `bookings`
 * (see supabase/migrations/0006_bookings.sql). A slot shown here can still be taken
 * by another student between page load and submit; the booking Server Action
 * catches that race and returns a friendly error.
 */
export function computeAvailableSlots({
  rules,
  bookings,
  durationHours,
  windowDays = 21,
  now = dayjs(),
}: {
  rules: AvailabilityRuleLike[];
  bookings: BookingLike[];
  durationHours: number;
  windowDays?: number;
  now?: dayjs.Dayjs;
}): DaySlots[] {
  const results: DaySlots[] = [];

  for (let offset = 0; offset < windowDays; offset++) {
    const date = now.add(offset, "day");
    const dayOfWeek = date.day();
    const dayRules = rules.filter((r) => r.day_of_week === dayOfWeek);
    if (dayRules.length === 0) continue;

    const daySlots: SlotOption[] = [];
    const dateStr = date.format("YYYY-MM-DD");

    for (const rule of dayRules) {
      const tz = rule.timezone || DEFAULT_TIMEZONE;
      let cursor = dayjs.tz(`${dateStr} ${rule.start_time}`, tz);
      const ruleEnd = dayjs.tz(`${dateStr} ${rule.end_time}`, tz);

      while (cursor.add(durationHours, "hour").isSameOrBefore(ruleEnd)) {
        const slotStart = cursor;
        const slotEnd = cursor.add(durationHours, "hour");

        if (slotStart.isAfter(now)) {
          const overlaps = bookings.some((b) => {
            const bStart = dayjs(b.start_time);
            const bEnd = dayjs(b.end_time);
            return slotStart.isBefore(bEnd) && slotEnd.isAfter(bStart);
          });

          if (!overlaps) {
            daySlots.push({ start: slotStart.toISOString(), end: slotEnd.toISOString() });
          }
        }

        cursor = cursor.add(1, "hour");
      }
    }

    if (daySlots.length > 0) {
      results.push({ date: dateStr, slots: daySlots });
    }
  }

  return results;
}
