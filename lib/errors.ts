/** Typed errors thrown by Server Actions so UI code can branch on `error.code`. */
export class AppError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "AppError";
  }
}

export class SlotUnavailableError extends AppError {
  constructor(message = "That slot was just booked. Please pick another time.") {
    super("SLOT_UNAVAILABLE", message);
  }
}

export class RescheduleLimitError extends AppError {
  constructor(
    message = "You've reached the maximum of 3 reschedules this month for this student.",
  ) {
    super("RESCHEDULE_LIMIT_EXCEEDED", message);
  }
}

export class SubscriptionRequiredError extends AppError {
  constructor(message = "An active subscription is required for this action.") {
    super("SUBSCRIPTION_REQUIRED", message);
  }
}

export class NotAuthorizedError extends AppError {
  constructor(message = "You are not authorized to perform this action.") {
    super("NOT_AUTHORIZED", message);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid input.") {
    super("VALIDATION_ERROR", message);
  }
}

/** Postgres error codes we specifically branch on. */
export const PG_ERROR_CODES = {
  EXCLUSION_VIOLATION: "23P01",
  RESCHEDULE_LIMIT: "P0001",
  BOOKING_NOT_FOUND: "P0002",
  NOT_AUTHORIZED: "P0003",
  BOOKING_NOT_RESCHEDULABLE: "P0004",
} as const;

/** Narrow an unknown Supabase/Postgres error to check its code without `any`. */
export function getPgErrorCode(error: unknown): string | undefined {
  if (error && typeof error === "object" && "code" in error) {
    return (error as { code?: string }).code;
  }
  return undefined;
}

/** Shape returned by Server Actions instead of throwing, so client code can render inline errors. */
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

export function actionError(error: unknown, fallbackMessage = "Something went wrong."): ActionResult<never> {
  if (error instanceof AppError) {
    return { success: false, error: { code: error.code, message: error.message } };
  }
  return { success: false, error: { code: "UNKNOWN", message: fallbackMessage } };
}
