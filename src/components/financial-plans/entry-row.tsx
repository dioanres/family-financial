"use client";

import { useState } from "react";
import { Pencil, Receipt } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { DeleteButton } from "@/components/financial-plans/delete-button";
import { EntryForm, type EditableEntry } from "@/components/financial-plans/entry-form";

export interface EntryRowData extends EditableEntry {
  dateLabel: string; // tanggal tampilan, mis. "31 Des 2026"
}

// Satu baris riwayat catatan. Tombol pensil membuka form edit di tempat.
export function EntryRow({ planId, entry }: { planId: string; entry: EntryRowData }) {
  const [editing, setEditing] = useState(false);
  const isIncome = entry.type === "INCOME";

  if (editing) {
    return (
      <div className="py-3">
        <EntryForm planId={planId} entry={entry} onDone={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 py-3">
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${isIncome ? "bg-[#def5ec] text-[#256757]" : "bg-[#fce9ec] text-[#a03d56]"}`}>
        <Receipt size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-bold">{entry.description}</p>
        <p className="text-sm text-muted-foreground">
          {isIncome ? "Pemasukan" : "Pengeluaran"} · {entry.dateLabel}
        </p>
      </div>
      <span className={`shrink-0 text-sm font-bold tabular-nums ${isIncome ? "text-[#247358]" : "text-[#352642]"}`}>
        {isIncome ? "+" : "−"}
        {formatCurrency(entry.amount)}
      </span>
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={`Ubah catatan ${entry.description}`}
        className="grid size-11 shrink-0 place-items-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-primary"
      >
        <Pencil size={16} aria-hidden="true" />
      </button>
      <DeleteButton
        url={`/api/financial-plans/${planId}/entries/${entry.id}`}
        label={`Hapus catatan ${entry.description}`}
        confirmMessage={`Hapus catatan "${entry.description}"?`}
      />
    </div>
  );
}
