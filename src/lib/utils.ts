import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Rentang waktu WIB (menit sejak 00:00):
// Pagi 04:00–10:00, Siang 10:01–15:00, Sore 15:01–18:00, Malam 18:01–03:59
// Zona waktu dipaksa Asia/Jakarta agar tidak bergantung pada zona server (mis. UTC).
export function getGreeting(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const minutes = hour * 60 + minute;
  if (minutes >= 4 * 60 && minutes <= 10 * 60) return "Selamat pagi";
  if (minutes > 10 * 60 && minutes <= 15 * 60) return "Selamat siang";
  if (minutes > 15 * 60 && minutes <= 18 * 60) return "Selamat sore";
  return "Selamat malam";
}
