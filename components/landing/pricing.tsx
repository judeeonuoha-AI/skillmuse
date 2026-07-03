import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatKobo } from "@/utils/format";

export function Pricing({
  studentPriceKobo,
  teacherPriceKobo,
}: {
  studentPriceKobo: number;
  teacherPriceKobo: number;
}) {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight">Pricing</h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
        Simple monthly subscriptions. Session prices are set individually by each teacher.
      </p>

      <div className="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2">
        <Card>
          <CardContent className="space-y-4">
            <h3 className="text-lg font-semibold">Student</h3>
            <p className="text-3xl font-semibold">
              {formatKobo(studentPriceKobo)}
              <span className="text-base font-normal text-muted-foreground">/month</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Book and message any teacher on the platform. Cancel anytime.
            </p>
            <Button className="w-full" render={<Link href="/signup" />}>
              Get started
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <h3 className="text-lg font-semibold">Teacher</h3>
            <p className="text-3xl font-semibold">
              {formatKobo(teacherPriceKobo)}
              <span className="text-base font-normal text-muted-foreground">/month</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Accept bookings and get paid for your sessions. Set your own hourly rate.
            </p>
            <Button className="w-full" variant="outline" render={<Link href="/signup?role=teacher" />}>
              Become a teacher
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
