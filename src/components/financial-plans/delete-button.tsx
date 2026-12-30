"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

interface DeleteButtonProps {
  url: string;
  label: string;
  /** Halaman tujuan setelah berhasil dihapus. Jika kosong, halaman di-refresh. */
  redirectTo?: string;
  confirmMessage: string;
}

export function DeleteButton({ url, label, redirectTo, confirmMessage }: DeleteButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (!window.confirm(confirmMessage)) return;
    setBusy(true);
    try {
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) {
        window.alert("Gagal menghapus. Silakan coba lagi.");
        return;
      }
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-label={label}
      className="grid size-11 shrink-0 place-items-center rounded-[11px] text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
    >
      <Trash2 size={18} />
    </button>
  );
}
