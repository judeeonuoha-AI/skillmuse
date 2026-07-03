import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getAllPaymentsAdmin } from "@/services/admin.service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatKobo } from "@/utils/format";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Reports" };

const TYPE_LABELS: Record<string, string> = {
  student_subscription: "Student subscriptions",
  teacher_subscription: "Teacher subscriptions",
  session: "Session payments",
};

export default async function AdminReportsPage() {
  await requireProfile("admin");
  const payments = await getAllPaymentsAdmin();
  const successful = payments.filter((p) => p.status === "success");

  const totalsByType = successful.reduce<Record<string, number>>((acc, p) => {
    acc[p.type] = (acc[p.type] ?? 0) + p.amount_kobo;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">Revenue by payment type.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {Object.entries(TYPE_LABELS).map(([type, label]) => (
          <Card key={type}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-2xl font-semibold">{formatKobo(totalsByType[type] ?? 0)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="space-y-2">
        <h2 className="font-medium">Recent payments</h2>
        {payments.slice(0, 50).map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-lg border border-border p-4">
            <div>
              <p className="font-medium">{p.payer?.full_name}</p>
              <p className="text-sm text-muted-foreground">
                {TYPE_LABELS[p.type] ?? p.type} · {dayjs(p.created_at).format("MMM D, YYYY")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-medium">{formatKobo(p.amount_kobo)}</span>
              <Badge variant={p.status === "success" ? "default" : p.status === "pending" ? "secondary" : "destructive"}>
                {p.status}
              </Badge>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
