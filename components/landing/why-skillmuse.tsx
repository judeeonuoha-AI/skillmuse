import { ShieldCheck, CalendarClock, CreditCard, Sparkles } from "lucide-react";

const REASONS = [
  {
    icon: ShieldCheck,
    title: "Vetted teachers",
    description: "Every teacher is manually approved by our team before they can accept bookings.",
  },
  {
    icon: CalendarClock,
    title: "No double-booking, ever",
    description: "Real-time availability means the slot you book is guaranteed to be yours.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description: "All payments are processed securely through Paystack.",
  },
  {
    icon: Sparkles,
    title: "1-on-1 attention",
    description: "Every session is a private, focused conversation with your teacher.",
  },
];

export function WhySkillMuse() {
  return (
    <section className="bg-card py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-3xl font-semibold tracking-tight">Why SkillMuse</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((reason) => (
            <div key={reason.title} className="space-y-3">
              <reason.icon className="size-8 text-primary" />
              <h3 className="font-medium">{reason.title}</h3>
              <p className="text-sm text-muted-foreground">{reason.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
