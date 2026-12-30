import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { summarizeFinancialPlan } from "@/lib/financial-plan";
import { formatCurrency } from "@/lib/utils";
import { EntryForm } from "@/components/financial-plans/entry-form";
import { DeleteButton } from "@/components/financial-plans/delete-button";
import { TargetForm } from "@/components/financial-plans/target-form";
import { TargetProgress } from "@/components/financial-plans/target-progress";
import { ArrowLeft, TrendingDown, TrendingUp, Wallet, Receipt } from "lucide-react";

const card = "rounded-[20px] border border-border bg-card p-4 shadow-[0_2px_5px_#29134a04] sm:p-5";

export default async function FinancialPlanDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const { familyId } = await getUserAndFamilyId(session.user.email);
  const plan = await prisma.financialPlan.findUnique({
    where: { id: params.id },
    include: { entries: { orderBy: { date: "desc" } } },
  });
  if (!plan || plan.familyId !== familyId) notFound();

  const totals = summarizeFinancialPlan(plan.entries);

  const reports = [
    { label: "Total Pemasukan", value: totals.income, icon: TrendingUp, tone: "bg-[#def5ec] text-[#247358]", valueClass: "text-[#247358]" },
    { label: "Total Pengeluaran", value: totals.expense, icon: TrendingDown, tone: "bg-[#fce9ec] text-[#a03d56]", valueClass: "text-[#a03d56]" },
    {
      label: "Selisih",
      value: totals.balance,
      icon: Wallet,
      tone: totals.balance >= 0 ? "bg-[#efe7ff] text-[#7042c8]" : "bg-[#fce9ec] text-[#a03d56]",
      valueClass: totals.balance >= 0 ? "text-primary" : "text-destructive",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/financial-plans" aria-label="Kembali ke daftar rencana" className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-white hover:bg-secondary">
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-[clamp(1.4rem,2.6vw,2rem)] leading-tight font-extrabold tracking-[-.04em]">{plan.name}</h1>
          {plan.description && <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>}
        </div>
        <DeleteButton
          url={`/api/financial-plans/${plan.id}`}
          label={`Hapus rencana ${plan.name}`}
          redirectTo="/financial-plans"
          confirmMessage={`Hapus rencana "${plan.name}" beserta seluruh catatannya?`}
        />
      </div>

      <section aria-label="Ringkasan rencana" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {reports.map((report) => (
          <article key={report.label} className={card}>
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#574966]">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${report.tone}`}>
                <report.icon size={18} aria-hidden="true" />
              </span>
              {report.label}
            </div>
            <p className={`mt-3 text-[clamp(1.25rem,2.25vw,1.7rem)] leading-tight font-extrabold tracking-[-.045em] tabular-nums ${report.valueClass}`}>
              {formatCurrency(report.value)}
            </p>
          </article>
        ))}
      </section>

      <section aria-label="Target nominal" className={`${card} grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]`}>
        <div>
          <h2 className="mb-3 text-lg font-extrabold">Progres Target</h2>
          <TargetProgress targetAmount={plan.targetAmount} balance={totals.balance} />
        </div>
        <div>
          <h2 className="mb-3 text-lg font-extrabold">Atur Target</h2>
          <TargetForm planId={plan.id} targetAmount={plan.targetAmount} />
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <section className={card}>
          <h2 className="mb-4 text-lg font-extrabold">Catat Pemasukan / Pengeluaran</h2>
          <EntryForm planId={plan.id} />
        </section>

        <section className={card}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Riwayat</h2>
            <span className="text-sm text-muted-foreground">{plan.entries.length} catatan</span>
          </div>
          {plan.entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Belum ada catatan. Tambahkan pemasukan atau pengeluaran pertama.</p>
          ) : (
            <div className="divide-y divide-[#f0edf5]">
              {plan.entries.map((entry) => {
                const isIncome = entry.type === "INCOME";
                return (
                  <div key={entry.id} className="flex items-center gap-3 py-3">
                    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${isIncome ? "bg-[#def5ec] text-[#256757]" : "bg-[#fce9ec] text-[#a03d56]"}`}>
                      <Receipt size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-bold">{entry.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {isIncome ? "Pemasukan" : "Pengeluaran"} · {entry.date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <span className={`shrink-0 text-sm font-bold tabular-nums ${isIncome ? "text-[#247358]" : "text-[#352642]"}`}>
                      {isIncome ? "+" : "−"}
                      {formatCurrency(entry.amount)}
                    </span>
                    <DeleteButton
                      url={`/api/financial-plans/${plan.id}/entries/${entry.id}`}
                      label={`Hapus catatan ${entry.description}`}
                      confirmMessage={`Hapus catatan "${entry.description}"?`}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
