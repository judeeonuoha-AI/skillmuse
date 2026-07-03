import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Please enter a valid URL.")
  .optional()
  .or(z.literal(""));

/** Schema for the client-side form (react-hook-form), where skills/languages are still raw comma-separated strings. */
export const teacherProfileFormSchema = z.object({
  bio: z.string().trim().min(50, "Tell students a bit more -- at least 50 characters.").max(2000),
  categoryIds: z.array(z.number()).min(1, "Select at least one category."),
  skills: z.string().trim().min(1, "Add at least one skill."),
  yearsExperience: z.number().int().min(0).max(60),
  portfolioUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  behanceUrl: optionalUrl,
  dribbbleUrl: optionalUrl,
  languages: z.string().trim().min(1, "Add at least one language."),
  hourlyRateNaira: z.number().positive("Hourly rate must be greater than zero."),
});

export type TeacherProfileFormInput = z.infer<typeof teacherProfileFormSchema>;

/** Schema used server-side once skills/languages have been split into arrays. */
export const teacherProfileSchema = teacherProfileFormSchema.extend({
  skills: z.array(z.string()).min(1, "Add at least one skill."),
  languages: z.array(z.string()).min(1, "Add at least one language."),
});

export type TeacherProfileInput = z.infer<typeof teacherProfileSchema>;

export function splitCommaList(value: string): string[] {
  return value.split(",").map((s) => s.trim()).filter(Boolean);
}

export const profileSettingsSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
});

export type ProfileSettingsInput = z.infer<typeof profileSettingsSchema>;
