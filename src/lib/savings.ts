// type datang dari kolom String di Prisma, jadi tidak bisa dijamin union literal.
export type SavingsEntryLike = { type: string; amount: number };
export type SavingsAccountLike = { kind: "CASH" | "GOLD"; balance: number };
export type GoldPriceLike = { pricePerGram: number; date: Date };

export interface SavingsTotal {
  total: number;
  cash: number;
  gold: number;
  goldGrams: number;
  goldPricePerGram: number | null;
  goldPriceDate: Date | null;
  goldPriceMissing: boolean;
}

export function accountBalance(entries: SavingsEntryLike[]): number {
  return entries.reduce((sum, e) => sum + (e.type === "DEPOSIT" ? e.amount : -e.amount), 0);
}

export function savingsTotal(accounts: SavingsAccountLike[], latestGoldPrice: GoldPriceLike | null): SavingsTotal {
  const cash = accounts.filter((a) => a.kind === "CASH").reduce((s, a) => s + a.balance, 0);
  const goldGrams = accounts.filter((a) => a.kind === "GOLD").reduce((s, a) => s + a.balance, 0);
  const goldPriceMissing = latestGoldPrice === null && goldGrams > 0;
  const gold = latestGoldPrice && !goldPriceMissing ? goldGrams * latestGoldPrice.pricePerGram : 0;
  return {
    total: cash + gold,
    cash,
    gold,
    goldGrams,
    goldPricePerGram: latestGoldPrice?.pricePerGram ?? null,
    goldPriceDate: latestGoldPrice?.date ?? null,
    goldPriceMissing,
  };
}
