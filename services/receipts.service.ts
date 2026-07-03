import { createClient } from "@/services/supabase/server";

export async function getReceiptsForUser(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select("*")
    .or(`payer_id.eq.${userId},teacher_id.eq.${userId}`)
    .order("issued_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getTeacherEarnings(teacherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select("*")
    .eq("teacher_id", teacherId)
    .eq("type", "session")
    .order("issued_at", { ascending: false });
  if (error) throw error;

  const totalKobo = data.reduce((sum, r) => sum + r.amount_kobo, 0);
  return { receipts: data, totalKobo };
}

export async function getReceiptById(receiptId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select(
      "*, payer:profiles!receipts_payer_id_fkey(full_name), teacher:profiles!receipts_teacher_id_fkey(full_name)",
    )
    .eq("id", receiptId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
