"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Coins } from "lucide-react";
import { usePersonalMode } from "@/lib/personal-mode-context";
import { formatCurrency } from "@/lib/utils";

const card = "rounded-[20px] border border-border bg-card p-4 shadow-[0_2px_5px_#29134a04] sm:p-5";

interface SavingsSummary {
  total: number;
  goldGrams: number;
  goldPriceMissing: boolean;
  goldPriceDate: string | null;
  hasAccounts: boolean;
}

// Dipasang di luar FamilyOnly supaya tampil di mode personal maupun keluarga.
export function SavingsTotalCard() {
  const { isPersonal } = usePersonalMode();
  const [summary, setSummary] = useState<SavingsSummary | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSummary(null);
    fetch(`/api/savings?personal=${isPersonal}`)
      .then((res) => res.json())
      .then((data) => { if (!cancelled) setSummary(data.summary ?? null); })
      .catch((e) => console.error(e));
    return () => { cancelled = true; };
  }, [isPersonal]);

  if (!summary) return null;

  let foot = "Belum ada tabungan";
  if (summary.hasAccounts) {
    if (summary.goldPriceMissing) foot = "Emas belum dihitung, harga belum ada";
    else if (summary.goldPriceDate) foot = `Emas dengan harga jual per ${new Date(summary.goldPriceDate).toLocaleDateString("id-ID")}`;
    else foot = "Uang tabungan";
  }

  return (
    <Link href="/savings#daftar-tabungan" className={`${card} block transition-shadow hover:shadow-md`}>
      <div className="flex items-center gap-2.5 text-sm font-bold text-[#574966]">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700 sm:size-10">
          <Coins size={19} aria-hidden="true" />
        </span>
        Total Tabungan
      </div>
      <p className="mt-3 text-[clamp(1.25rem,2.25vw,1.8rem)] leading-tight font-extrabold tracking-[-.045em] tabular-nums break-words">
        {formatCurrency(summary.total)}
      </p>
      {summary.goldGrams > 0 && (
        <p className="mt-1 text-sm text-muted-foreground">Qty emas {summary.goldGrams.toLocaleString("id-ID", { maximumFractionDigits: 3 })} gram</p>
      )}
      <p className="mt-1.5 text-sm text-muted-foreground">{foot}</p>
    </Link>
  );
}
