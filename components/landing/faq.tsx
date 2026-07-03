const FAQS = [
  {
    question: "How do I book a session?",
    answer:
      "Subscribe as a student, find a teacher you like, choose an available date, time, and duration, then pay securely to confirm your booking.",
  },
  {
    question: "Can a teacher cancel my session?",
    answer:
      "Teachers can't cancel or reject bookings. They can only reschedule, and only up to three times per month for the same student.",
  },
  {
    question: "How do I become a teacher?",
    answer:
      "Sign up as a teacher, verify your email, complete your profile with your categories, rate, and availability, and subscribe. Our team reviews and approves new teacher profiles.",
  },
  {
    question: "What payment methods are supported?",
    answer: "All payments are processed securely through Paystack.",
  },
  {
    question: "Can I get a receipt for my payments?",
    answer: "Yes -- every payment generates a downloadable PDF receipt, available in your dashboard.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight">Frequently Asked Questions</h2>
      <div className="mt-10 space-y-3">
        {FAQS.map((faq) => (
          <details key={faq.question} className="group rounded-lg border border-border p-4">
            <summary className="cursor-pointer list-none font-medium marker:content-none">
              {faq.question}
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
