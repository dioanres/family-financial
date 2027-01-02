import { describe, expect, it } from "vitest";
import { getFinancialPlanProgress, isEntryType, parseEntryInput, parseTargetAmount, summarizeFinancialPlan } from "./financial-plan";

describe("summarizeFinancialPlan", () => {
  it("mengembalikan nol untuk rencana tanpa entri", () => {
    expect(summarizeFinancialPlan([])).toEqual({ income: 0, expense: 0, balance: 0 });
  });

  it("menjumlahkan pemasukan dan pengeluaran terpisah", () => {
    const totals = summarizeFinancialPlan([
      { type: "INCOME", amount: 5_000_000 },
      { type: "INCOME", amount: 1_500_000 },
      { type: "EXPENSE", amount: 2_000_000 },
      { type: "EXPENSE", amount: 750_000 },
    ]);
    expect(totals).toEqual({ income: 6_500_000, expense: 2_750_000, balance: 3_750_000 });
  });

  it("selisih negatif jika pengeluaran lebih besar", () => {
    expect(summarizeFinancialPlan([{ type: "INCOME", amount: 100 }, { type: "EXPENSE", amount: 300 }]).balance).toBe(-200);
  });

  it("mengabaikan tipe yang tidak dikenal", () => {
    expect(summarizeFinancialPlan([{ type: "OTHER", amount: 999 }])).toEqual({ income: 0, expense: 0, balance: 0 });
  });
});

describe("isEntryType", () => {
  it("hanya menerima INCOME dan EXPENSE", () => {
    expect(isEntryType("INCOME")).toBe(true);
    expect(isEntryType("EXPENSE")).toBe(true);
    expect(isEntryType("income")).toBe(false);
    expect(isEntryType(undefined)).toBe(false);
  });
});

describe("getFinancialPlanProgress", () => {
  it("mengembalikan null jika target belum diisi", () => {
    expect(getFinancialPlanProgress(null, 1_000)).toBeNull();
    expect(getFinancialPlanProgress(undefined, 1_000)).toBeNull();
    expect(getFinancialPlanProgress(0, 1_000)).toBeNull();
  });

  it("menghitung persentase dari selisih terhadap target", () => {
    expect(getFinancialPlanProgress(10_000_000, 2_500_000)).toEqual({ percent: 25, remaining: 7_500_000, reached: false });
  });

  it("membatasi bar 0–100 dan menandai tercapai", () => {
    expect(getFinancialPlanProgress(1_000_000, 1_500_000)).toEqual({ percent: 100, remaining: 0, reached: true });
    expect(getFinancialPlanProgress(1_000_000, -200_000)).toEqual({ percent: 0, remaining: 1_200_000, reached: false });
  });
});

describe("parseTargetAmount", () => {
  it("menerima kosong sebagai tanpa target", () => {
    expect(parseTargetAmount(null)).toEqual({ ok: true, value: null });
    expect(parseTargetAmount("")).toEqual({ ok: true, value: null });
  });

  it("menerima angka dan string digit", () => {
    expect(parseTargetAmount(10_000_000)).toEqual({ ok: true, value: 10_000_000 });
    expect(parseTargetAmount("10000000")).toEqual({ ok: true, value: 10_000_000 });
  });

  it("menolak nilai tidak positif atau bukan angka", () => {
    expect(parseTargetAmount(0)).toEqual({ ok: false });
    expect(parseTargetAmount(-5)).toEqual({ ok: false });
    expect(parseTargetAmount("abc")).toEqual({ ok: false });
  });
});

describe("parseEntryInput", () => {
  it("menerima catatan valid dan menormalkan keterangan", () => {
    const result = parseEntryInput({ type: "INCOME", amount: 500000, description: "  Bonus  ", date: "2026-12-31" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.description).toBe("Bonus");
      expect(result.value.type).toBe("INCOME");
      expect(result.value.amount).toBe(500000);
    }
  });

  it("menolak jenis, nominal, dan keterangan yang tidak valid", () => {
    expect(parseEntryInput({ type: "OTHER", amount: 1, description: "x" })).toEqual({ ok: false, error: "Jenis harus pemasukan atau pengeluaran" });
    expect(parseEntryInput({ type: "EXPENSE", amount: 0, description: "x" })).toEqual({ ok: false, error: "Nominal harus lebih dari 0" });
    expect(parseEntryInput({ type: "EXPENSE", amount: 5, description: "   " })).toEqual({ ok: false, error: "Keterangan wajib diisi" });
  });
});
