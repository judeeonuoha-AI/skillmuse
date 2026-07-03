import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getLatestSubscription, isSubscriptionActive } from "@/services/subscriptions.service";
import { getSubscriptionPriceKobo } from "@/services/platform-settings.service";
import { SubscribeButton } from "@/components/payments/subscribe-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatKobo } from "@/utils/format";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Subscription" };

export default async function TeacherSubscriptionPage() {
  const profile = await requireProfile("teacher");
  const [subscription, priceKobo] = await Promise.all([
    getLatestSubscription(profile.id, "teacher"),
    getSubscriptionPriceKobo("teacher"),
  ]);

  const active = subscription ? isSubscriptionActive(subscription.current_period_end) : false;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Subscription</h1>
        <p className="text-muted-foreground">
          An active subscription lets you accept paid bookings and receive payments.
        </p>
      </div>

      <Card className="max-w-md">
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <Badge variant={active ? "default" : "secondary"}>{active ? "Active" : "Inactive"}</Badge>
          </div>
          {subscription ? (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {active ? "Renews / expires" : "Expired"}
              </span>
              <span>{dayjs(subscription.current_period_end).format("MMMM D, YYYY")}</span>
            </div>
          ) : null}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Price</span>
            <span className="font-medium">{formatKobo(priceKobo)}/month</span>
          </div>
          <SubscribeButton type="teacher" label={active ? "Renew subscription" : "Subscribe now"} />
        </CardContent>
      </Card>
    </div>
  );
}
