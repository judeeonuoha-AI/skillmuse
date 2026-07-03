import { requireProfile } from "@/services/profile.service";
import { getAdminStats } from "@/services/admin.service";
import { Card, CardContent } from "@/components/ui/card";
import { formatKobo } from "@/utils/format";

export default async function AdminOverviewPage() {
  await requireProfile("admin");
  const stats = await getAdminStats();

  const cards = [
    { label: "Total students", value: stats.total_students },
    { label: "Total teachers", value: stats.total_teachers },
    { label: "Pending approvals", value: stats.pending_approvals },
    { label: "Active subscriptions", value: stats.active_subscriptions },
    { label: "Active bookings", value: stats.active_bookings },
    { label: "Completed bookings", value: stats.completed_bookings },
    { label: "Total revenue", value: formatKobo(stats.total_revenue_kobo) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform overview</h1>
        <p className="text-muted-foreground">Key metrics across SkillMuse.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-semibold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
