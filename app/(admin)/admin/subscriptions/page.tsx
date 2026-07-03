import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getAllSubscriptions } from "@/services/admin.service";
import { isSubscriptionActive } from "@/services/subscriptions.service";
import { Badge } from "@/components/ui/badge";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Subscriptions" };

export default async function AdminSubscriptionsPage() {
  await requireProfile("admin");
  const subscriptions = await getAllSubscriptions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Subscriptions</h1>
        <p className="text-muted-foreground">Most recent 100 subscription records.</p>
      </div>

      {subscriptions.length === 0 ? (
        <p className="text-muted-foreground">No subscriptions yet.</p>
      ) : (
        <div className="space-y-2">
          {subscriptions.map((sub) => {
            const active = isSubscriptionActive(sub.current_period_end);
            return (
              <div key={sub.id} className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">{sub.user?.full_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {sub.type} · expires {dayjs(sub.current_period_end).format("MMM D, YYYY")}
                  </p>
                </div>
                <Badge variant={active ? "default" : "secondary"}>{active ? "Active" : "Expired"}</Badge>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
