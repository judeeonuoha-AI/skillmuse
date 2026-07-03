import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getTeacherEarnings } from "@/services/receipts.service";
import { Card, CardContent } from "@/components/ui/card";
import { formatKobo } from "@/utils/format";
import dayjs from "@/lib/dayjs";

export const metadata: Metadata = { title: "Earnings" };

export default async function TeacherEarningsPage() {
  const profile = await requireProfile("teacher");
  const { receipts, totalKobo } = await getTeacherEarnings(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Earnings</h1>
        <p className="text-muted-foreground">
          Total earned from completed session payments. Payouts to your bank account
          are arranged directly with the SkillMuse team.
        </p>
      </div>

      <Card className="max-w-sm">
        <CardContent>
          <p className="text-sm text-muted-foreground">Total earnings</p>
          <p className="text-3xl font-semibold text-primary">{formatKobo(totalKobo)}</p>
        </CardContent>
      </Card>

      {receipts.length === 0 ? (
        <p className="text-muted-foreground">No session payments yet.</p>
      ) : (
        <div className="space-y-3">
          {receipts.map((receipt) => (
            <div key={receipt.id} className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="font-medium">{receipt.receipt_number}</p>
                <p className="text-sm text-muted-foreground">{dayjs(receipt.issued_at).format("MMM D, YYYY")}</p>
              </div>
              <span className="font-medium">{formatKobo(receipt.amount_kobo)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
