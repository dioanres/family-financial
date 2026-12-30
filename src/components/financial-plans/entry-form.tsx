"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CurrencyInput } from "@/components/ui/currency-input";

export function EntryForm({ planId }: { planId: string }) {
  const router = useRouter();
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(() => new Date().toLocaleDateString("sv-SE"));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/financial-plans/${planId}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, amount: Number(amount), description, date }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan");
        return;
      }
      setAmount("");
      setDescription("");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  const typeButton = (value: "INCOME" | "EXPENSE", label: string, active: string) => (
    <button
      type="button"
      aria-pressed={type === value}
      onClick={() => setType(value)}
      className={`min-h-11 flex-1 rounded-[11px] border px-3 text-sm font-bold ${
        type === value ? active : "border-border bg-white text-muted-foreground hover:bg-secondary"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <div className="flex gap-2">
        {typeButton("INCOME", "Pemasukan", "border-[#9fdcc6] bg-[#def5ec] text-[#247358]")}
        {typeButton("EXPENSE", "Pengeluaran", "border-[#f2c1cb] bg-[#fce9ec] text-[#a03d56]")}
      </div>
      <label className="grid gap-1 text-sm font-bold">
        Keterangan
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          maxLength={120}
          placeholder="Contoh: Tiket pesawat"
          className="min-h-11 rounded-xl border border-input bg-white px-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1 text-sm font-bold">
          <label htmlFor="plan-entry-amount">Nominal</label>
          <CurrencyInput id="plan-entry-amount" value={amount} onChange={setAmount} required className="min-h-11 border-input bg-white" />
        </div>
        <label className="grid gap-1 text-sm font-bold">
          Tanggal
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="min-h-11 rounded-xl border border-input bg-white px-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={saving || !amount}
        className="min-h-11 rounded-[11px] bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {saving ? "Menyimpan..." : "Tambah"}
      </button>
    </form>
  );
}
