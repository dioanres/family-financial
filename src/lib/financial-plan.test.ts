import { describe, expect, it } from "vitest";
import { isEntryType, summarizeFinancialPlan } from "./financial-plan";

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
