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
