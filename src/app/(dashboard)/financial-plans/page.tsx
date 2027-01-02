import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { summarizeFinancialPlan } from "@/lib/financial-plan";
import { formatCurrency } from "@/lib/utils";
import { CreatePlanForm } from "@/components/financial-plans/create-plan-form";
import { TargetProgress } from "@/components/financial-plans/target-progress";
import { ArrowRight, PiggyBank } from "lucide-react";

const card = "rounded-[20px] border border-border bg-card p-4 shadow-[0_2px_5px_#29134a04] sm:p-5";

export default async function FinancialPlansPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;

  const { familyId } = await getUserAndFamilyId(session.user.email);

  const plans = familyId
    ? await prisma.financialPlan.findMany({
        where: { familyId },
        include: { entries: { select: { type: true, amount: true } } },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#e9defa] bg-gradient-to-r from-[#f3edff] via-[#f0e6ff] to-[#e9dcff] p-5 sm:p-7">
        <div>
          <h1 className="text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.1] font-extrabold tracking-[-.047em]">Rencana Keuangan</h1>
          <p className="mt-2 text-sm text-[#554269] sm:text-[15px]">
            Susun rencana keuangan keluarga, lalu catat pemasukan dan pengeluarannya.
          </p>
        </div>
        {familyId && <CreatePlanForm />}
      </section>

      {!familyId && (
        <div className={`${card} text-center text-sm text-muted-foreground`}>
          Anda belum tergabung dalam keluarga. Buat atau gabung keluarga di Pengaturan untuk membuat rencana.
        </div>
      )}

      {familyId && plans.length === 0 && (
        <div className={`${card} text-center`}>
          <p className="font-bold">Belum ada rencana keuangan</p>
          <p className="mt-1 text-sm text-muted-foreground">Mulai dengan membuat rencana pertama, misalnya dana liburan atau renovasi rumah.</p>
        </div>
      )}

      {plans.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {plans.map((plan) => {
            const totals = summarizeFinancialPlan(plan.entries);
            return (
              <Link key={plan.id} href={`/financial-plans/${plan.id}`} className={`${card} group block transition-shadow hover:shadow-md`}>
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <PiggyBank size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="break-words text-base font-extrabold">{plan.name}</h2>
                    {plan.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{plan.description}</p>}
                  </div>
                  <ArrowRight size={16} className="mt-1 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Masuk</dt>
                    <dd className="font-bold text-[#247358] tabular-nums">{formatCurrency(totals.income)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Keluar</dt>
                    <dd className="font-bold text-[#a03d56] tabular-nums">{formatCurrency(totals.expense)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Selisih</dt>
                    <dd className={`font-bold tabular-nums ${totals.balance >= 0 ? "text-primary" : "text-destructive"}`}>
                      {formatCurrency(totals.balance)}
                    </dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <TargetProgress targetAmount={plan.targetAmount} balance={totals.balance} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
