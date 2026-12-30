"use client";

import { useRouter } from "next/navigation";
import { CalendarDays, ChevronDown } from "lucide-react";
import { formatMonthLabel, shiftMonth } from "@/lib/month";

interface MonthFilterProps {
  /** Bulan yang sedang dipilih, format YYYY-MM. */
  month: string;
  /** Bulan berjalan saat render server, format YYYY-MM. */
  currentMonth: string;
  basePath: string;
}

export function MonthFilter({ month, currentMonth, basePath }: MonthFilterProps) {
  const router = useRouter();

  // 12 bulan terakhir, termasuk bulan berjalan. Bulan yang dipilih ikut ditambahkan jika di luar rentang.
  const options = Array.from({ length: 12 }, (_, i) => shiftMonth(currentMonth, -i));
  if (!options.includes(month)) options.push(month);

  return (
    <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[11px] border border-[#e8e2ef] bg-white px-3.5 text-sm font-semibold text-[#423653] hover:bg-[#f7f3ff]">
      <CalendarDays size={17} aria-hidden="true" />
      <span>{formatMonthLabel(month)}</span>
      <ChevronDown size={15} aria-hidden="true" />
      <select
        aria-label="Pilih periode"
        value={month}
        onChange={(e) => router.push(`${basePath}?month=${e.target.value}`)}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {formatMonthLabel(option)}
          </option>
        ))}
      </select>
    </label>
  );
}
