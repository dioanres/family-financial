import { formatCurrency } from "@/lib/utils";

export interface WeeklyFlow {
  income: number;
  expense: number;
}

// Diagram batang arus kas per minggu, gaya new-design: 4 minggu per bulan.
export function CashFlowChart({ weeks }: { weeks: WeeklyFlow[] }) {
  const peak = Math.max(0, ...weeks.flatMap((w) => [w.income, w.expense]));
  // Skala sumbu Y: kelipatan 1 juta, minimal 2 juta per langkah.
  const step = Math.max(2_000_000, Math.ceil(peak / 4 / 1_000_000) * 1_000_000);
  const scale = step * 4;

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#645a74]">
        <span className="flex items-center gap-2">
          <i className="size-2.5 rounded-[3px] bg-[#9061ed]" aria-hidden="true" />
          Uang Masuk
        </span>
        <span className="flex items-center gap-2">
          <i className="size-2.5 rounded-[3px] bg-[#d8c5fa]" aria-hidden="true" />
          Uang Keluar
        </span>
      </div>

      <div
        className="grid grid-cols-[2.4rem_minmax(0,1fr)] gap-x-2"
        role="img"
        aria-label={weeks
          .map((w, i) => `Minggu ${i + 1}: masuk ${formatCurrency(w.income)}, keluar ${formatCurrency(w.expense)}`)
          .join("; ")}
      >
        <div className="relative h-[164px] text-xs text-[#645a74]">
          {[4, 3, 2, 1, 0].map((n) => (
            <span key={n} className="absolute left-0 -translate-y-1/2" style={{ top: `${(4 - n) * 25}%` }}>
              {n ? `${(n * step) / 1_000_000} jt` : "0"}
            </span>
          ))}
        </div>

        <div className="relative h-[164px]">
          {[0, 25, 50, 75, 100].map((y) => (
            <div key={y} className="absolute w-full border-t border-dashed border-[#eae4f0]" style={{ top: `${y}%` }} />
          ))}
          <div className="absolute inset-0 grid grid-cols-4">
            {weeks.map((w, i) => (
              <div key={i} className="flex items-end justify-center gap-1.5 px-1 sm:gap-2.5">
                {[w.income, w.expense].map((amount, j) => (
                  <div
                    key={j}
                    title={formatCurrency(amount)}
                    className={`w-[32%] max-w-9 rounded-t-md ${j ? "bg-[#d8c5fa]" : "bg-[#9061ed]"}`}
                    style={{ height: `${(amount / scale) * 100}%` }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="col-start-2 mt-2.5 grid grid-cols-4 text-center text-xs text-[#645a74]">
          {weeks.map((_, i) => (
            <span key={i}>Minggu {i + 1}</span>
          ))}
        </div>
      </div>
    </>
  );
}

// Kelompokkan transaksi ke 4 minggu: tanggal 1–7, 8–14, 15–21, dan 22 sampai akhir bulan.
export function groupByWeek(rows: { date: Date; amount: number; type: string }[]): WeeklyFlow[] {
  const weeks: WeeklyFlow[] = Array.from({ length: 4 }, () => ({ income: 0, expense: 0 }));
  for (const row of rows) {
    const index = Math.min(3, Math.floor((row.date.getDate() - 1) / 7));
    if (row.type === "INCOME") weeks[index].income += row.amount;
    if (row.type === "EXPENSE") weeks[index].expense += row.amount;
  }
  return weeks;
}
