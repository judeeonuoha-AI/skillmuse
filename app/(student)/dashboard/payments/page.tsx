import type { Metadata } from "next";
import Link from "next/link";
import { requireProfile } from "@/services/profile.service";
import { getReceiptsForUser } from "@/services/receipts.service";
import { Button } from "@/components/ui/button";
import { formatKobo } from "@/utils/format";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Payments & receipts" };

const TYPE_LABELS: Record<string, string> = {
  student_subscription: "Subscription",
  teacher_subscription: "Subscription",
  session: "Session",
};

export default async function StudentPaymentsPage() {
  const profile = await requireProfile("student");
  const receipts = await getReceiptsForUser(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Payments &amp; receipts</h1>
        <p className="text-muted-foreground">Every payment you&apos;ve made on SkillMuse.</p>
      </div>

      {receipts.length === 0 ? (
        <p className="text-muted-foreground">No payments yet.</p>
      ) : (
        <div className="space-y-3">
          {receipts.map((receipt) => (
            <div key={receipt.id} className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="font-medium">{TYPE_LABELS[receipt.type] ?? receipt.type}</p>
                <p className="text-sm text-muted-foreground">
                  {receipt.receipt_number} · {dayjs(receipt.issued_at).format("MMM D, YYYY")}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-medium">{formatKobo(receipt.amount_kobo)}</span>
                <Button variant="outline" size="sm" render={<Link href={`/receipts/${receipt.id}/pdf`} />}>
                  Download PDF
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
