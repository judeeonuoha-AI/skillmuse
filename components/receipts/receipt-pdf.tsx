import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import dayjs from "@/lib/dayjs";
import { formatKobo } from "@/utils/format";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, color: "#0F172A" },
  brand: { fontSize: 18, fontWeight: 700, marginBottom: 24, color: "#4F46E5" },
  title: { fontSize: 16, fontWeight: 700, marginBottom: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8, borderBottom: "1px solid #E2E8F0", paddingBottom: 8 },
  label: { color: "#64748B" },
  value: { fontWeight: 700 },
  amount: { fontSize: 20, fontWeight: 700, marginTop: 24 },
});

const TYPE_LABELS: Record<string, string> = {
  student_subscription: "Student Subscription",
  teacher_subscription: "Teacher Subscription",
  session: "Session Payment",
};

export function ReceiptPdf({
  receiptNumber,
  type,
  payerName,
  teacherName,
  amountKobo,
  issuedAt,
}: {
  receiptNumber: string;
  type: string;
  payerName: string;
  teacherName: string | null;
  amountKobo: number;
  issuedAt: string;
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>SkillMuse</Text>
        <Text style={styles.title}>Payment Receipt</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Receipt Number</Text>
          <Text style={styles.value}>{receiptNumber}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Payment Type</Text>
          <Text style={styles.value}>{TYPE_LABELS[type] ?? type}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Paid By</Text>
          <Text style={styles.value}>{payerName}</Text>
        </View>
        {teacherName ? (
          <View style={styles.row}>
            <Text style={styles.label}>Teacher</Text>
            <Text style={styles.value}>{teacherName}</Text>
          </View>
        ) : null}
        <View style={styles.row}>
          <Text style={styles.label}>Date</Text>
          <Text style={styles.value}>{dayjs(issuedAt).format("MMMM D, YYYY h:mm A")}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Status</Text>
          <Text style={styles.value}>Paid</Text>
        </View>

        <Text style={styles.amount}>{formatKobo(amountKobo)}</Text>
      </Page>
    </Document>
  );
}
