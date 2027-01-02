import { formatCurrency } from "@/lib/utils";
import { getFinancialPlanProgress } from "@/lib/financial-plan";

interface TargetProgressProps {
  targetAmount: number | null;
  balance: number;
}

// Progres target nominal: selisih pemasukan - pengeluaran dibandingkan dengan target.
export function TargetProgress({ targetAmount, balance }: TargetProgressProps) {
  const progress = getFinancialPlanProgress(targetAmount, balance);
  if (!progress || targetAmount === null) {
    return <p className="text-sm text-muted-foreground">Belum ada target nominal.</p>;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-muted-foreground">Target {formatCurrency(targetAmount)}</span>
        <span className="font-bold tabular-nums">{progress.reached ? "Tercapai" : `${progress.percent}%`}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Progres target rencana"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        className="h-2.5 overflow-hidden rounded-full bg-accent"
      >
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress.percent}%` }} />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {progress.reached ? "Target sudah tercapai." : `Sisa ${formatCurrency(progress.remaining)} lagi untuk mencapai target.`}
      </p>
    </div>
  );
}
