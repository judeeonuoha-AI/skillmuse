import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhookSignature, verifyTransaction } from "@/lib/paystack";
import { processVerifiedPayment } from "@/services/payments.service";

/**
 * Paystack webhook -- the authoritative confirmer of payment success (the client
 * redirect in app/payments/callback/page.tsx also processes payments, but either
 * can fire first; processVerifiedPayment() is idempotent so only one actually
 * applies side effects).
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as { event: string; data: { reference: string } };

  if (event.event === "charge.success") {
    // Re-verify against Paystack's API directly rather than trusting the webhook
    // payload's contents alone -- defense in depth against a forged/replayed event.
    const verified = await verifyTransaction(event.data.reference);
    await processVerifiedPayment(verified.data);
  }

  return NextResponse.json({ received: true });
}
