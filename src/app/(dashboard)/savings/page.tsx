"use client";

import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";
import { CurrencyInput } from "@/components/ui/currency-input";
import { usePersonalMode } from "@/lib/personal-mode-context";
import { Plus, Trash2, X, AlertCircle, CheckCircle, Coins } from "lucide-react";

interface SavingsAccount { id: string; name: string; kind: "CASH" | "GOLD"; balance: number; }
interface SavingsSummary {
  total: number; cash: number; gold: number; goldGrams: number;
  goldPricePerGram: number | null; goldPriceDate: string | null; goldPriceMissing: boolean; hasAccounts: boolean;
}
interface GoldPrice { pricePerGram: number; date: string; }

const today = () => new Date().toISOString().split("T")[0];

export default function SavingsPage() {
  const { isPersonal } = usePersonalMode();
  const [accounts, setAccounts] = useState<SavingsAccount[]>([]);
  const [summary, setSummary] = useState<SavingsSummary | null>(null);
  const [goldPrice, setGoldPrice] = useState<GoldPrice | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<"CASH" | "GOLD">("CASH");
  const [creating, setCreating] = useState(false);

  const [entryAccountId, setEntryAccountId] = useState<string | null>(null);
  const [entryType, setEntryType] = useState<"DEPOSIT" | "WITHDRAW">("DEPOSIT");
  const [entryAmount, setEntryAmount] = useState("");
  const [entryDate, setEntryDate] = useState(today());
  const [entryNote, setEntryNote] = useState("");
  const [entrySaving, setEntrySaving] = useState(false);

  function showToast(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }

  async function load() {
    try {
      const [savingsRes, goldRes] = await Promise.all([
        fetch(`/api/savings?personal=${isPersonal}`),
        fetch("/api/gold-price"),
      ]);
      const savings = await savingsRes.json();
      const gold = await goldRes.json();
      setAccounts(savings.accounts || []);
      setSummary(savings.summary || null);
      setGoldPrice(gold.price || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { setLoading(true); load(); }, [isPersonal]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/savings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, kind: newKind, personal: isPersonal }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewName("");
        showToast("success", "Tabungan ditambahkan");
        load();
      } else {
        showToast("error", data.error || "Gagal menambah tabungan");
      }
    } catch {
      showToast("error", "Terjadi kesalahan jaringan");
    } finally {
      setCreating(false);
    }
  }

  async function handleEntry(e: React.FormEvent, accountId: string) {
    e.preventDefault();
    setEntrySaving(true);
    try {
      const account = accounts.find((a) => a.id === accountId);
      const amount = account?.kind === "GOLD" ? parseFloat(entryAmount) : Number(entryAmount);
      const res = await fetch(`/api/savings/${accountId}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: entryType, amount, date: entryDate, note: entryNote }),
      });
      const data = await res.json();
      if (res.ok) {
        setEntryAccountId(null);
        setEntryAmount("");
        setEntryNote("");
        showToast("success", "Catatan tersimpan");
        load();
      } else {
        showToast("error", data.error || "Gagal menyimpan catatan");
      }
    } catch {
      showToast("error", "Terjadi kesalahan jaringan");
    } finally {
      setEntrySaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus tabungan ini beserta seluruh catatannya?")) return;
    try {
      const res = await fetch(`/api/savings/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        showToast("success", "Tabungan dihapus");
        load();
      } else {
        showToast("error", data.error || "Gagal menghapus tabungan");
      }
    } catch {
      showToast("error", "Terjadi kesalahan jaringan");
    }
  }

  if (loading) return <div className="flex items-center justify-center min-h-[50vh]"><div className="text-muted-foreground">Memuat...</div></div>;

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed top-4 right-4 z-[100] flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.type === "error" ? "bg-destructive text-destructive-foreground" : "bg-emerald-600 text-white"}`}>
          {toast.type === "error" ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
          {toast.message}
          <button onClick={() => setToast(null)} className="ml-2 opacity-70 hover:opacity-100"><X size={14} /></button>
        </div>
      )}

      <div className="rounded-[22px] border border-[#e9defa] bg-gradient-to-r from-[#f3edff] via-[#f0e6ff] to-[#e9dcff] p-5 sm:p-7">
        <h1 className="text-2xl font-bold tracking-tight">Tabungan</h1>
        <p className="text-muted-foreground mt-1">{isPersonal ? "Tabungan pribadi" : "Tabungan keluarga"}</p>
      </div>

      <div className="rounded-[20px] border border-[#eae6f2] bg-white p-5 shadow-[0_2px_5px_#29134a04]">
        <p className="text-sm text-muted-foreground">Total tabungan</p>
        <p className="mt-2 text-2xl font-bold">{formatCurrency(summary?.total ?? 0)}</p>
        {summary?.goldPriceMissing ? (
          <p className="mt-2 text-sm text-orange-600">Belum ada harga emas. Nilai emas belum dihitung.</p>
        ) : summary?.goldPriceDate ? (
          <p className="mt-2 text-xs text-muted-foreground">Emas dihitung dengan harga jual per {new Date(summary.goldPriceDate).toLocaleDateString("id-ID")}</p>
        ) : null}
      </div>

      <div className="rounded-[20px] border border-[#eae6f2] bg-white p-5 shadow-[0_2px_5px_#29134a04]">
        <p className="text-sm font-semibold">Harga emas (harga jual per gram)</p>
        {goldPrice ? (
          <p className="mt-2 text-sm">
            {formatCurrency(goldPrice.pricePerGram)} per gram, per {new Date(goldPrice.date).toLocaleDateString("id-ID")}
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">Belum ada harga emas. Admin dapat menambahkannya lewat database.</p>
        )}
      </div>

      <div className="space-y-3">
        {accounts.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-border bg-card p-8 text-center">
            <div className="mb-3 text-4xl">💰</div>
            <h3 className="text-lg font-semibold">Belum ada tabungan</h3>
            <p className="mt-2 text-sm text-muted-foreground">Tambahkan uang atau emas yang ingin Anda catat.</p>
          </div>
        ) : accounts.map((a) => {
          const goldValue = a.kind === "GOLD" && goldPrice ? a.balance * goldPrice.pricePerGram : null;
          return (
            <div key={a.id} className="rounded-[20px] border border-[#eae6f2] bg-white p-5 shadow-[0_2px_5px_#29134a04]">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{a.kind === "GOLD" ? "🪙" : "💵"} {a.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {a.kind === "GOLD"
                      ? `${a.balance.toLocaleString("id-ID", { maximumFractionDigits: 3 })} gram${goldValue !== null ? ` · ${formatCurrency(goldValue)}` : " · belum ada harga"}`
                      : formatCurrency(a.balance)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setEntryAccountId(entryAccountId === a.id ? null : a.id)} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent">Catat</button>
                  <button onClick={() => handleDelete(a.id)} aria-label="Hapus tabungan" className="rounded-lg p-1.5 text-muted-foreground hover:bg-red-50 hover:text-destructive"><Trash2 size={14} /></button>
                </div>
              </div>

              {entryAccountId === a.id && (
                <form onSubmit={(e) => handleEntry(e, a.id)} className="mt-4 space-y-3 border-t pt-4">
                  <div className="flex gap-2">
                    <select value={entryType} onChange={(e) => setEntryType(e.target.value as "DEPOSIT" | "WITHDRAW")} className="rounded-lg border bg-background px-3 py-2 text-sm">
                      <option value="DEPOSIT">Setoran</option>
                      <option value="WITHDRAW">Penarikan</option>
                    </select>
                    <div className="flex-1">
                      {a.kind === "CASH" ? (
                        <CurrencyInput value={entryAmount} onChange={setEntryAmount} required placeholder="Nominal" />
                      ) : (
                        <input type="number" step="0.001" min="0" value={entryAmount} onChange={(e) => setEntryAmount(e.target.value)} required placeholder="Gram" className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} required className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm" />
                    <input type="text" value={entryNote} onChange={(e) => setEntryNote(e.target.value)} placeholder="Catatan (opsional)" className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm" />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEntryAccountId(null)} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent">Batal</button>
                    <button type="submit" disabled={entrySaving} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
                      {entrySaving ? "Menyimpan..." : "Simpan"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>

      <form onSubmit={handleCreate} className="rounded-[20px] border border-[#eae6f2] bg-white p-5 shadow-[0_2px_5px_#29134a04] space-y-3">
        <p className="text-sm font-semibold flex items-center gap-2"><Coins size={16} /> Tambah tabungan</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={60} required placeholder="Nama, mis. Dana darurat / Emas Antam" className="flex-1 rounded-lg border bg-background px-3 py-2.5 text-sm" />
          <select value={newKind} onChange={(e) => setNewKind(e.target.value as "CASH" | "GOLD")} className="rounded-lg border bg-background px-3 py-2.5 text-sm">
            <option value="CASH">Uang</option>
            <option value="GOLD">Emas</option>
          </select>
          <button type="submit" disabled={creating} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
            <Plus size={16} /> Tambah
          </button>
        </div>
      </form>
    </div>
  );
}
