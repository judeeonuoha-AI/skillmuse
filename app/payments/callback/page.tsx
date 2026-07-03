import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { verifyTransaction } from "@/lib/paystack";
import { processVerifiedPayment } from "@/services/payments.service";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Payment status" };

export default async function PaymentCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const reference = params.reference ?? params.trxref;

  if (!reference) {
    return <StatusScreen success={false} message="No payment reference was provided." />;
  }

  try {
    const verified = await verifyTransaction(reference);
    const result = await processVerifiedPayment(verified.data);

    if (verified.data.status !== "success") {
      return <StatusScreen success={false} message="Your payment was not successful. Please try again." />;
    }

    const isSubscription = result.payment.type !== "session";
    return (
      <StatusScreen
        success
        message={
          isSubscription
            ? "Your subscription is now active."
            : "Your session is confirmed. We've sent you a confirmation."
        }
      />
    );
  } catch {
    return <StatusScreen success={false} message="We couldn't verify this payment. Please contact support if you were charged." />;
  }
}

function StatusScreen({ success, message }: { success: boolean; message: string }) {
  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      {success ? (
        <CheckCircle2 className="size-12 text-secondary" />
      ) : (
        <XCircle className="size-12 text-destructive" />
      )}
      <h1 className="text-2xl font-semibold tracking-tight">
        {success ? "Payment successful" : "Payment issue"}
      </h1>
      <p className="text-muted-foreground">{message}</p>
      <Button render={<Link href="/dashboard" />}>Go to dashboard</Button>
    </div>
  );
}
