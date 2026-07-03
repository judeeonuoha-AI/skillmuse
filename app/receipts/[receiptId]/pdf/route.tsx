import { NextResponse, type NextRequest } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { getReceiptById } from "@/services/receipts.service";
import { ReceiptPdf } from "@/components/receipts/receipt-pdf";

export async function GET(request: NextRequest, { params }: { params: Promise<{ receiptId: string }> }) {
  const { receiptId } = await params;
  const receipt = await getReceiptById(receiptId);

  if (!receipt) {
    return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
  }

  const buffer = await renderToBuffer(
    <ReceiptPdf
      receiptNumber={receipt.receipt_number}
      type={receipt.type}
      payerName={receipt.payer?.full_name ?? "—"}
      teacherName={receipt.teacher?.full_name ?? null}
      amountKobo={receipt.amount_kobo}
      issuedAt={receipt.issued_at}
    />,
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${receipt.receipt_number}.pdf"`,
    },
  });
}
