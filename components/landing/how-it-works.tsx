const STEPS = [
  {
    title: "Discover a teacher",
    description: "Search and filter experienced creative teachers by skill, category, rate, and availability.",
  },
  {
    title: "Subscribe & book",
    description: "Subscribe to SkillMuse, then pick a date, time, and duration that works for you.",
  },
  {
    title: "Pay securely",
    description: "Pay online with Paystack. Your session is instantly confirmed -- no back and forth.",
  },
  {
    title: "Learn & grow",
    description: "Meet your teacher, learn 1-on-1, and leave a review to help other creatives.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight">How It Works</h2>
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <div key={step.title} className="space-y-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
              {i + 1}
            </div>
            <h3 className="font-medium">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
