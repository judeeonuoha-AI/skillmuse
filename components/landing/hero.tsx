import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 text-center sm:py-32">
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
        Learn Directly From Experienced Creative Teachers
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-balance">
        Discover talented teachers across design, photography, branding, fashion, music,
        writing, marketing, animation, and more. Subscribe, book one-on-one sessions, and
        accelerate your creative journey.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Button size="lg" render={<Link href="/teachers" />}>
          Find a Teacher
        </Button>
        <Button size="lg" variant="outline" render={<Link href="/signup?role=teacher" />}>
          Become a Teacher
        </Button>
      </div>
    </section>
  );
}
