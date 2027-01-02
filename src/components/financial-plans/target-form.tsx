"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CurrencyInput } from "@/components/ui/currency-input";

interface TargetFormProps {
  planId: string;
  targetAmount: number | null;
}

export function TargetForm({ planId, targetAmount }: TargetFormProps) {
  const router = useRouter();
  const [value, setValue] = useState(targetAmount ? String(targetAmount) : "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(next: string) {
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/financial-plans/${planId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetAmount: next === "" ? null : next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan target");
        return;
      }
      setValue(next);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(value);
      }}
      className="grid gap-2"
    >
      {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <label className="grid gap-1 text-sm font-bold">
        Target nominal (Rp)
        <CurrencyInput id="target-amount" value={value} onChange={setValue} placeholder="Misal 10.000.000" />
      </label>
      <div className="flex flex-wrap justify-end gap-2">
        {targetAmount !== null && (
          <button
            type="button"
            disabled={saving}
            onClick={() => save("")}
            className="min-h-11 rounded-[11px] border border-border bg-white px-4 text-sm font-semibold hover:bg-secondary disabled:opacity-50"
          >
            Hapus target
          </button>
        )}
        <button
          type="submit"
          disabled={saving || value === ""}
          className="min-h-11 rounded-[11px] bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "Simpan Target"}
        </button>
      </div>
    </form>
  );
}
