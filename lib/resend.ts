import "server-only";
import { Resend } from "resend";

const FROM = process.env.RESEND_FROM_EMAIL ?? "SkillMuse <notifications@skillmuse.app>";

// Lazily constructed so a missing RESEND_API_KEY (e.g. during `next build` before
// env vars are configured) doesn't crash module evaluation -- only actual send
// attempts fail, and those are already caught in send() below.
let resendClient: Resend | null = null;
function getResendClient(): Resend {
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

function baseTemplate(title: string, bodyHtml: string): string {
  return `
  <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #0F172A;">
    <p style="font-size: 20px; font-weight: 600; margin-bottom: 24px;">Skill<span style="color:#4F46E5">Muse</span></p>
    <h1 style="font-size: 20px; margin-bottom: 16px;">${title}</h1>
    <div style="font-size: 15px; line-height: 1.6; color: #334155;">${bodyHtml}</div>
    <p style="margin-top: 32px; font-size: 13px; color: #94A3B8;">SkillMuse -- Learn directly from experienced creative teachers.</p>
  </div>`;
}

async function send(to: string, subject: string, title: string, bodyHtml: string) {
  try {
    await getResendClient().emails.send({ from: FROM, to, subject, html: baseTemplate(title, bodyHtml) });
  } catch (error) {
    // Email delivery failures shouldn't break the underlying operation (payment, booking, etc).
    console.error(`Failed to send email "${subject}" to ${to}:`, error);
  }
}

export async function sendWelcomeEmail(to: string, fullName: string) {
  await send(
    to,
    "Welcome to SkillMuse",
    `Welcome, ${fullName}!`,
    `<p>Your email is verified and your account is ready. Explore teachers, complete your profile, and start your creative journey.</p>`,
  );
}

export async function sendSubscriptionConfirmationEmail(to: string, amountFormatted: string, expiresOn: string) {
  await send(
    to,
    "Your SkillMuse subscription is active",
    "Subscription confirmed",
    `<p>We received your payment of <strong>${amountFormatted}</strong>. Your subscription is active until <strong>${expiresOn}</strong>.</p>`,
  );
}

export async function sendBookingConfirmationEmail(
  to: string,
  counterpartName: string,
  whenFormatted: string,
  amountFormatted: string,
) {
  await send(
    to,
    "Booking confirmed",
    "Your session is confirmed",
    `<p>Session with <strong>${counterpartName}</strong> on <strong>${whenFormatted}</strong>.</p><p>Amount paid: ${amountFormatted}</p>`,
  );
}

export async function sendBookingReminderEmail(to: string, counterpartName: string, whenFormatted: string) {
  await send(
    to,
    "Reminder: your session is tomorrow",
    "Upcoming session reminder",
    `<p>You have a session with <strong>${counterpartName}</strong> on <strong>${whenFormatted}</strong>. See you there!</p>`,
  );
}

export async function sendBookingRescheduledEmail(to: string, counterpartName: string, newWhenFormatted: string) {
  await send(
    to,
    "Your session was rescheduled",
    "Session rescheduled",
    `<p>Your session with <strong>${counterpartName}</strong> has been rescheduled to <strong>${newWhenFormatted}</strong>.</p>`,
  );
}

export async function sendSessionReceiptEmail(to: string, receiptNumber: string, amountFormatted: string) {
  await send(
    to,
    "Your SkillMuse receipt",
    "Payment receipt",
    `<p>Receipt <strong>${receiptNumber}</strong> for <strong>${amountFormatted}</strong> is available in your dashboard.</p>`,
  );
}

export async function sendTeacherApprovalEmail(to: string, fullName: string) {
  await send(
    to,
    "You're approved on SkillMuse",
    `Congratulations, ${fullName}!`,
    `<p>Your teacher profile has been approved by our team. As long as your subscription is active, you're now visible to students.</p>`,
  );
}
