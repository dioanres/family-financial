import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, getGreeting } from "@/lib/utils";
import { parseMonthParam, monthRange, formatMonthLabel } from "@/lib/month";
import { getBudgetRowsForMonth } from "@/lib/budget-summary";
import { FamilyOnly } from "@/components/dashboard/mode-aware";
import { PersonalSummary } from "@/components/dashboard/personal-summary";
import { MonthFilter } from "@/components/dashboard/month-filter";
import { SavingsTotalCard } from "@/components/dashboard/savings-total-card";
import { CashFlowChart, groupByWeek } from "@/components/dashboard/cash-flow-chart";
import {
  Wallet,
  CheckSquare,
  ShoppingCart,
  Calendar,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Plus,
  Receipt,
} from "lucide-react";
import Link from "next/link";

const card = "rounded-[20px] border border-border bg-card p-4 shadow-[0_2px_5px_#29134a04] sm:p-5";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { month?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { familyMembers: { include: { family: true } } },
  });

  const familyId = user?.familyMembers[0]?.familyId;
  const familyName = user?.familyMembers[0]?.family?.name || "Keluarga";
  const displayName = user?.name || session.user.email;
  const month = parseMonthParam(searchParams?.month);
  const currentMonth = parseMonthParam();
  const { start: startOfMonth, end: endOfMonth } = monthRange(month);
  const monthLabel = formatMonthLabel(month);
  const greeting = getGreeting();

  let transactions: {
    id: string;
    type: string;
    amount: number;
    date: Date;
    description: string | null;
    category: { name: string } | null;
  }[] = [];
  let budgetRows: Awaited<ReturnType<typeof getBudgetRowsForMonth>> = [];
  let pendingTasks = 0, shoppingItems = 0, monthEvents = 0;

  if (familyId) {
    [transactions, budgetRows, pendingTasks, shoppingItems, monthEvents] = await Promise.all([
      prisma.transaction.findMany({
        where: { familyId, isPersonal: false, date: { gte: startOfMonth, lte: endOfMonth } },
        include: { category: true },
        orderBy: { date: "desc" },
      }),
      getBudgetRowsForMonth({ familyId }, month),
      prisma.task.count({ where: { familyId, isPersonal: false, status: { not: "COMPLETED" } } }),
      prisma.shoppingItem.count({ where: { familyId, isBought: false } }),
      prisma.calendarEvent.count({ where: { familyId, startTime: { gte: startOfMonth, lte: endOfMonth } } }),
    ]);
  }

  const income = transactions.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const weeks = groupByWeek(transactions);
  const recent = transactions.slice(0, 3);

  const stats = [
    {
      label: "Saldo Periode",
      amount: balance,
      foot: "Selisih uang masuk dan keluar",
      icon: Wallet,
      tone: balance >= 0 ? "bg-[#efe7ff] text-[#7042c8]" : "bg-[#fce9ec] text-[#a03d56]",
      span: "col-span-2 sm:col-span-1",
    },
    {
      label: "Uang Masuk",
      amount: income,
      foot: "Total pemasukan periode ini",
      icon: TrendingUp,
      tone: "bg-[#def5ec] text-[#247358]",
      span: "",
    },
    {
      label: "Uang Keluar",
      amount: expense,
      foot: "Total pengeluaran periode ini",
      icon: TrendingDown,
      tone: "bg-[#fce9ec] text-[#a03d56]",
      span: "",
    },
  ];

  const quickActions = [
    { label: "Tugas", count: pendingTasks, icon: CheckSquare, href: "/tasks", description: "tugas belum selesai" },
    { label: "Belanja", count: shoppingItems, icon: ShoppingCart, href: "/shopping", description: "item perlu dibeli" },
    { label: "Agenda", count: monthEvents, icon: Calendar, href: "/calendar", description: `acara ${monthLabel}` },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#e9defa] bg-gradient-to-r from-[#f3edff] via-[#f0e6ff] to-[#e9dcff] p-5 sm:p-7">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.1] font-extrabold tracking-[-.047em]">{greeting} 👋</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#554269] sm:text-[15px]">
            Selamat datang <span className="font-bold text-foreground">{displayName}</span> di{" "}
            <span className="font-bold text-foreground">{familyName}</span>. Kelola keuangan hari ini, wujudkan impian keluarga bersama.
          </p>
          <Link
            href="/finance"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-[11px] bg-primary px-4 text-sm font-bold text-primary-foreground shadow-[0_4px_8px_#7746cf29] hover:bg-primary/90"
          >
            <Plus size={19} /> Tambah Transaksi
          </Link>
        </div>
      </section>

      {/* Filter periode + ringkasan */}
      <section aria-labelledby="summary" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="summary" className="text-[22px] leading-tight font-extrabold tracking-[-.035em]">Ringkasan Keuangan</h2>
            <p className="mt-1 text-sm text-muted-foreground">Pantau kondisi keuangan keluarga dalam satu tempat.</p>
          </div>
          <MonthFilter month={month} currentMonth={currentMonth} basePath="/dashboard" />
        </div>

        <PersonalSummary month={month} monthLabel={monthLabel} />

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:gap-4">
          <SavingsTotalCard />
        </div>

        <FamilyOnly>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:gap-4">
            {stats.map((stat) => (
              <Link
                key={stat.label}
                href="/finance"
                className={`${card} ${stat.span} block transition-shadow hover:shadow-md`}
              >
                <div className="flex items-center gap-2.5 text-sm font-bold text-[#574966]">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-xl sm:size-10 ${stat.tone}`}>
                    <stat.icon size={19} aria-hidden="true" />
                  </span>
                  {stat.label}
                </div>
                <p className="mt-3 text-[clamp(1.25rem,2.25vw,1.8rem)] leading-tight font-extrabold tracking-[-.045em] tabular-nums break-words">
                  {formatCurrency(stat.amount)}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">{stat.foot}</p>
              </Link>
            ))}
          </div>
        </FamilyOnly>
      </section>

      <FamilyOnly>
        {/* Arus kas + budgeting */}
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <section className={card}>
            <h2 className="text-xl font-extrabold tracking-[-.035em]">Arus Kas</h2>
            <p className="mt-0.5 mb-4 text-sm text-muted-foreground">Uang masuk dan keluar per minggu</p>
            <CashFlowChart weeks={weeks} />
          </section>

          <section className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-2">
              <div>
                <h2 className="text-xl font-extrabold tracking-[-.035em]">Budgeting</h2>
                <p className="text-sm text-muted-foreground">Pemakaian anggaran bulanan</p>
              </div>
              <Link href="/budgets" className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-bold text-primary hover:underline">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>

            {budgetRows.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Belum ada budget untuk {monthLabel}.</p>
            ) : (
              <div className="grid gap-4">
                {budgetRows.map((row) => {
                  const pct = row.amount > 0 ? Math.round((row.spent / row.amount) * 100) : 0;
                  const over = pct > 100;
                  return (
                    <div key={row.id}>
                      <div className="mb-2 flex items-center gap-2.5">
                        <span className="min-w-0 flex-1 truncate text-sm font-bold">{row.name}</span>
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${
                            over ? "bg-destructive/10 text-destructive" : "bg-accent text-primary"
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={row.name}
                        aria-valuenow={Math.min(100, pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-[7px] overflow-hidden rounded-full bg-[#f0edf5]"
                      >
                        <div
                          className={`h-full rounded-full ${over ? "bg-destructive" : "bg-[#9165ec]"}`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex flex-wrap justify-between gap-x-2 text-sm">
                        <span className="font-semibold">{formatCurrency(row.spent)}</span>
                        <span className="text-muted-foreground">dari {formatCurrency(row.amount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Transaksi terakhir */}
        <section className={card}>
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <div>
              <h2 className="text-xl font-extrabold tracking-[-.035em]">Transaksi Terakhir</h2>
              <p className="text-sm text-muted-foreground">Aktivitas keuangan di periode ini</p>
            </div>
            <Link href="/finance" className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-bold text-primary hover:underline">
              Lihat semua <ArrowRight size={15} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Belum ada transaksi untuk periode ini.</p>
          ) : (
            <div className="mt-3 divide-y divide-[#f0edf5]">
              {recent.map((t) => {
                const isIncome = t.type === "INCOME";
                return (
                  <div key={t.id} className="flex items-center gap-3 py-3">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                        isIncome ? "bg-[#def5ec] text-[#256757]" : "bg-[#f0e9ff] text-[#7042c8]"
                      }`}
                    >
                      {isIncome ? <TrendingUp size={19} /> : <Receipt size={19} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-bold">{t.description || t.category?.name || "Transaksi"}</p>
                      <p className="text-sm text-muted-foreground">
                        {t.category?.name || (isIncome ? "Pemasukan" : "Pengeluaran")} ·{" "}
                        {t.date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-bold tabular-nums ${isIncome ? "text-[#247358]" : "text-[#352642]"}`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatCurrency(t.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Akses cepat */}
        <section aria-labelledby="quick">
          <h2 id="quick" className="mb-3 text-lg font-extrabold tracking-[-.02em]">Akses Cepat</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {quickActions.map((action) => (
              <Link key={action.label} href={action.href} className={`${card} group flex items-center gap-4 transition-shadow hover:shadow-md`}>
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                  <action.icon size={20} aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <p className="text-2xl font-extrabold">{action.count}</p>
                  <p className="text-sm text-muted-foreground">{action.description}</p>
                </div>
                <ArrowRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>
      </FamilyOnly>

      {!familyId && (
        <div className="rounded-[20px] border border-dashed border-border bg-card p-8 text-center">
          <div className="mb-3 text-4xl">👨‍👩‍👧‍👦</div>
          <h3 className="text-lg font-extrabold">Buat Grup Keluarga</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Undang anggota keluarga Anda untuk mulai mengelola keuangan, tugas, dan agenda bersama.
          </p>
          <Link
            href="/settings"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-[11px] bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90"
          >
            Mulai Sekarang
          </Link>
        </div>
      )}
    </div>
  );
}
