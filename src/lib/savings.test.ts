import { describe, it, expect } from "vitest";
import { accountBalance, savingsTotal } from "./savings";

describe("accountBalance", () => {
  it("menjumlahkan deposit dan mengurangi penarikan", () => {
    expect(accountBalance([
      { type: "DEPOSIT", amount: 500000 },
      { type: "WITHDRAW", amount: 200000 },
    ])).toBe(300000);
  });
});

describe("savingsTotal", () => {
  it("mengonversi emas ke rupiah memakai harga terbaru", () => {
    const date = new Date("2027-01-02");
    const t = savingsTotal(
      [{ kind: "CASH", balance: 1000000 }, { kind: "GOLD", balance: 2 }],
      { pricePerGram: 1500000, date },
    );
    expect(t.gold).toBe(3000000);
    expect(t.total).toBe(4000000);
    expect(t.goldPriceMissing).toBe(false);
  });

  it("tidak memasukkan emas ke total jika belum ada harga", () => {
    const t = savingsTotal([{ kind: "CASH", balance: 1000000 }, { kind: "GOLD", balance: 2 }], null);
    expect(t.total).toBe(1000000);
    expect(t.goldPriceMissing).toBe(true);
    expect(t.goldGrams).toBe(2);
  });

  it("tidak menandai harga hilang jika tidak ada saldo emas", () => {
    const t = savingsTotal([{ kind: "CASH", balance: 500000 }], null);
    expect(t.goldPriceMissing).toBe(false);
    expect(t.total).toBe(500000);
  });
});
