/** Canonical list of creative categories, must match supabase/migrations/0003_categories_seed.sql */
export const CREATIVE_CATEGORIES = [
  "Graphic Design",
  "UI Design",
  "UX Design",
  "Product Design",
  "Branding",
  "Illustration",
  "Photography",
  "Videography",
  "Motion Graphics",
  "Animation",
  "Fashion Design",
  "Interior Design",
  "Music Production",
  "Singing",
  "Creative Writing",
  "Copywriting",
  "Content Creation",
  "Digital Marketing",
  "Social Media",
  "Public Speaking",
  "Creative Entrepreneurship",
] as const;

export const SESSION_DURATIONS_HOURS = [1, 2, 3] as const;
export type SessionDurationHours = (typeof SESSION_DURATIONS_HOURS)[number];

export const USER_ROLES = ["student", "teacher", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const BOOKING_STATUSES = [
  "pending_payment",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_TYPES = [
  "student_subscription",
  "teacher_subscription",
  "session",
] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];

export const SUBSCRIPTION_TYPES = ["student", "teacher"] as const;
export type SubscriptionType = (typeof SUBSCRIPTION_TYPES)[number];

export const MAX_RESCHEDULES_PER_MONTH = 3;

export const PENDING_BOOKING_EXPIRY_MINUTES = 30;

export const DEFAULT_TIMEZONE = "Africa/Lagos";

export const PLATFORM_SETTING_KEYS = {
  studentSubscriptionPriceKobo: "student_subscription_price_kobo",
  teacherSubscriptionPriceKobo: "teacher_subscription_price_kobo",
  subscriptionPeriodDays: "subscription_period_days",
  platformName: "platform_name",
} as const;

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
