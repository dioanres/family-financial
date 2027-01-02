"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { CurrencyInput } from "@/components/ui/currency-input";

export function CreatePlanForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/financial-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, targetAmount: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat rencana");
        return;
      }
      setName("");
      setDescription("");
      setTarget("");
      setOpen(false);
      router.push(`/financial-plans/${data.plan.id}`);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-[11px] bg-primary px-4 text-sm font-bold text-primary-foreground shadow-[0_4px_8px_#7746cf29] hover:bg-primary/90"
      >
        <Plus size={18} /> Buat Rencana
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-[20px] border border-border bg-card p-4 shadow-[0_2px_5px_#29134a04] sm:p-5">
      <h2 className="text-lg font-extrabold">Rencana Keuangan Baru</h2>
      {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <label className="grid gap-1 text-sm font-bold">
        Nama rencana
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={80}
          placeholder="Contoh: Liburan ke Bandung"
          className="min-h-11 rounded-xl border border-input bg-white px-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <label className="grid gap-1 text-sm font-bold">
        Deskripsi <span className="font-normal text-muted-foreground">(opsional)</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Tujuan dan catatan singkat"
          className="rounded-xl border border-input bg-white px-3 py-2 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      <div className="grid gap-1 text-sm font-bold">
        <span>Target nominal <span className="font-normal text-muted-foreground">(opsional)</span></span>
        <CurrencyInput value={target} onChange={setTarget} placeholder="Misal 10.000.000" />
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="min-h-11 rounded-[11px] border border-border bg-white px-4 text-sm font-semibold hover:bg-secondary"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 rounded-[11px] bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "Simpan Rencana"}
        </button>
      </div>
    </form>
  );
}
