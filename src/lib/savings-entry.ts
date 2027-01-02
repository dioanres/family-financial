export interface EntryInput {
  type: "DEPOSIT" | "WITHDRAW";
  amount: number;          // uang (CASH) atau total gram (GOLD)
  gramPerUnit: number | null;
  qty: number | null;
  date: Date;
  note: string | null;
}

export type ParseResult = { ok: true; value: EntryInput } | { ok: false; error: string };

// Validasi satu catatan (dipakai create dan edit). Emas: total gram = gramPerUnit x qty.
export function parseEntryInput(body: Record<string, unknown>, kind: "CASH" | "GOLD"): ParseResult {
  const { type, amount, gramPerUnit, qty, date, note } = body;
  if (type !== "DEPOSIT" && type !== "WITHDRAW") {
    return { ok: false, error: "Tipe harus DEPOSIT atau WITHDRAW" };
  }

  let parsedDate = new Date();
  if (date !== undefined && date !== null && date !== "") {
    parsedDate = new Date(date as string);
    if (Number.isNaN(parsedDate.getTime())) return { ok: false, error: "Tanggal tidak valid" };
  }
  const cleanNote = typeof note === "string" && note.trim() ? note.trim() : null;

  if (kind === "GOLD") {
    if (typeof gramPerUnit !== "number" || !Number.isFinite(gramPerUnit) || gramPerUnit <= 0) {
      return { ok: false, error: "Gram per unit harus angka lebih dari 0" };
    }
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) {
      return { ok: false, error: "Qty harus bilangan bulat minimal 1" };
    }
    return { ok: true, value: { type, amount: gramPerUnit * qty, gramPerUnit, qty, date: parsedDate, note: cleanNote } };
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Jumlah harus angka lebih dari 0" };
  }
  return { ok: true, value: { type, amount, gramPerUnit: null, qty: null, date: parsedDate, note: cleanNote } };
}
