import { z } from "zod";
import { SESSION_DURATIONS_HOURS } from "@/lib/constants";

export const availabilityRuleSchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format."),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format."),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be after start time.",
    path: ["endTime"],
  });

export type AvailabilityRuleInput = z.infer<typeof availabilityRuleSchema>;

export const createBookingSchema = z.object({
  teacherId: z.string().uuid(),
  startTime: z.string().datetime(),
  durationHours: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const rescheduleBookingSchema = z.object({
  bookingId: z.string().uuid(),
  newStartTime: z.string().datetime(),
});

export type RescheduleBookingInput = z.infer<typeof rescheduleBookingSchema>;

export { SESSION_DURATIONS_HOURS };
