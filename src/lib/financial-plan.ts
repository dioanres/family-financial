export type FinancialPlanEntryType = "INCOME" | "EXPENSE";

export interface FinancialPlanEntryLike {
  type: string;
  amount: number;
}

export interface FinancialPlanTotals {
  income: number;
  expense: number;
  balance: number;
}

// Total pemasukan, pengeluaran, dan selisih dari daftar entri sebuah rencana.
export function summarizeFinancialPlan(entries: FinancialPlanEntryLike[]): FinancialPlanTotals {
  let income = 0;
  let expense = 0;
  for (const entry of entries) {
    if (entry.type === "INCOME") income += entry.amount;
    if (entry.type === "EXPENSE") expense += entry.amount;
  }
  return { income, expense, balance: income - expense };
}

export function isEntryType(value: unknown): value is FinancialPlanEntryType {
  return value === "INCOME" || value === "EXPENSE";
}

export interface FinancialPlanProgress {
  // Persentase selisih terhadap target, dibatasi 0–100 untuk lebar progress bar.
  percent: number;
  // Sisa yang masih dibutuhkan untuk mencapai target (0 jika sudah tercapai).
  remaining: number;
  reached: boolean;
}

// Progres target dihitung dari selisih (pemasukan - pengeluaran).
// Mengembalikan null jika target belum diisi atau tidak positif.
export function getFinancialPlanProgress(
  targetAmount: number | null | undefined,
  balance: number,
): FinancialPlanProgress | null {
  if (targetAmount == null || !(targetAmount > 0)) return null;
  const rawPercent = (balance / targetAmount) * 100;
  return {
    percent: Math.min(100, Math.max(0, Math.round(rawPercent))),
    remaining: Math.max(0, targetAmount - balance),
    reached: balance >= targetAmount,
  };
}

// Membaca target nominal dari body request. Kosong/null berarti tanpa target.
// Nilai harus angka positif jika diisi (boleh berupa string digit dari input Rupiah).
export function parseTargetAmount(value: unknown): { ok: true; value: number | null } | { ok: false } {
  if (value === null || value === undefined || value === "") return { ok: true, value: null };
  const amount = typeof value === "number" ? value : Number(String(value).replace(/\D/g, ""));
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false };
  return { ok: true, value: amount };
}

export interface FinancialPlanEntryInput {
  type: FinancialPlanEntryType;
  amount: number;
  description: string;
  date: Date;
}

// Validasi catatan pemasukan/pengeluaran dari body request (dipakai buat dan ubah catatan).
export function parseEntryInput(body: Record<string, unknown>): { ok: true; value: FinancialPlanEntryInput } | { ok: false; error: string } {
  const amount = Number(body.amount);
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const date = typeof body.date === "string" && body.date ? new Date(`${body.date}T12:00:00`) : new Date();

  if (!isEntryType(body.type)) return { ok: false, error: "Jenis harus pemasukan atau pengeluaran" };
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: "Nominal harus lebih dari 0" };
  if (!description) return { ok: false, error: "Keterangan wajib diisi" };
  if (description.length > 120) return { ok: false, error: "Keterangan maksimal 120 karakter" };
  if (Number.isNaN(date.getTime())) return { ok: false, error: "Tanggal tidak valid" };
  return { ok: true, value: { type: body.type, amount, description, date } };
}
