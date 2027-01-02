import { prisma } from "@/lib/prisma";
import { accountBalance, savingsTotal, type SavingsTotal } from "@/lib/savings";

export type SavingsSummaryResult = SavingsTotal & { hasAccounts: boolean };

export async function getSavingsSummary(scope: { familyId: string } | { userId: string }): Promise<SavingsSummaryResult> {
  const scopeWhere = "familyId" in scope ? { familyId: scope.familyId, isPersonal: false } : { userId: scope.userId, isPersonal: true };

  const [accounts, latest] = await Promise.all([
    prisma.savingsAccount.findMany({ where: scopeWhere, include: { entries: true } }),
    prisma.goldPrice.findFirst({ orderBy: { date: "desc" } }),
  ]);

  const total = savingsTotal(
    accounts.map((a) => ({ kind: a.kind as "CASH" | "GOLD", balance: accountBalance(a.entries) })),
    latest ? { pricePerGram: latest.pricePerGram, date: latest.date } : null,
  );

  return { ...total, hasAccounts: accounts.length > 0 };
}
