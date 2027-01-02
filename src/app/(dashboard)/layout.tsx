"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  CheckSquare,
  Calendar,
  ShoppingCart,
  Settings,
  LogOut,
  Target,
  Users,
  PiggyBank,
  Coins,
  MoreHorizontal,
  X,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/components/notification-bell";
import { EnablePushButton } from "@/components/enable-push-button";
import { OneSignalInit } from "@/components/onesignal-init";
import { PersonalModeProvider } from "@/lib/personal-mode-context";
import { PersonalModeToggle } from "@/components/personal-mode-toggle";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Keuangan", href: "/finance", icon: Wallet },
  { label: "Budget", href: "/budgets", icon: Target },
  { label: "Arisan", href: "/arisan", icon: Users },
  { label: "Rencana Keuangan", href: "/financial-plans", icon: PiggyBank },
  { label: "Tabungan", href: "/savings", icon: Coins },
  { label: "Tugas", href: "/tasks", icon: CheckSquare },
  { label: "Belanja", href: "/shopping", icon: ShoppingCart },
  { label: "Kalender", href: "/calendar", icon: Calendar },
  { label: "Pengaturan", href: "/settings", icon: Settings },
];

// Tab utama di bottom nav mobile; sisanya masuk ke sheet "Lainnya".
const mobileTabHrefs = ["/dashboard", "/finance", "/budgets", "/arisan"];
const mobileTabs = mobileTabHrefs.map((href) => navItems.find((item) => item.href === href)!);
const mobileMoreItems = navItems.filter((item) => !mobileTabHrefs.includes(item.href));

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  // Tutup sheet "Lainnya" saat pindah halaman.
  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <PersonalModeProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Background statis untuk semua menu, di belakang konten */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/images/header-bg.webp)" }}
        />
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-background/90" />
        <OneSignalInit />

        {/* Sidebar desktop */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[246px] flex-col overflow-y-auto border-r border-border bg-card px-[18px] lg:flex">
          <Link href="/dashboard" className="mt-6 flex min-h-12 items-center gap-3 rounded-xl px-2">
            <span className="grid size-[43px] shrink-0 place-items-center rounded-[13px] border border-border bg-white">
              <Image src="/logo/logo.png" alt="" width={26} height={26} />
            </span>
            <span>
              <span className="block text-[21px] leading-tight font-extrabold tracking-[-.6px]">
                Rumadana<span className="text-primary">.</span>
              </span>
              <span className="block text-sm font-medium text-muted-foreground">Keuangan Keluarga</span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="mt-10 grid gap-1.5">
            <p className="mb-2 px-3 text-sm font-bold text-muted-foreground">Menu Utama</p>
            {navItems.slice(0, 4).map((item) => (
              <SidebarLink key={item.href} item={item} active={isActivePath(pathname, item.href)} />
            ))}
            <p className="mt-6 mb-2 px-3 text-sm font-bold text-muted-foreground">Lainnya</p>
            {navItems.slice(4).map((item) => (
              <SidebarLink key={item.href} item={item} active={isActivePath(pathname, item.href)} />
            ))}
          </nav>

          <div className="mt-auto pt-6">
            <div className="border-t border-border py-3 space-y-1">
              <EnablePushButton />
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <LogOut size={18} />
                Keluar
              </button>
            </div>
          </div>
        </aside>

        <div className="lg:pl-[246px]">
          {/* Header: mobile dan desktop */}
          <header className="sticky top-0 z-20 border-b border-border bg-card pt-[env(safe-area-inset-top)]">
            <div className="mx-auto flex min-h-[66px] max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-7 xl:px-8">
              <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2.5 rounded-xl lg:hidden">
                <span className="grid size-10 shrink-0 place-items-center rounded-[12px] border border-border bg-white">
                  <Image src="/logo/logo.png" alt="" width={22} height={22} />
                </span>
                <span className="text-lg font-extrabold tracking-[-.04em]">
                  Rumadana<span className="text-primary">.</span>
                </span>
              </Link>
              <div className="hidden text-sm font-semibold text-muted-foreground lg:block">Keuangan Keluarga</div>
              <div className="flex shrink-0 items-center gap-2">
                <PersonalModeToggle />
                <NotificationBell />
              </div>
            </div>
          </header>

          <main className="relative z-10 mx-auto max-w-[1200px] px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-7 sm:pt-7 lg:pb-10 xl:px-8">
            {children}
          </main>
        </div>

        {/* Bottom navigation mobile */}
        <nav
          aria-label="Navigasi bawah"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-5px_24px_#321b5c0d] lg:hidden"
        >
          <div className="mx-auto grid max-w-lg grid-cols-5 gap-0.5 px-1.5 py-1.5">
            {mobileTabs.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-center text-xs font-bold leading-tight transition-colors",
                    active ? "text-primary" : "text-muted-foreground hover:bg-secondary"
                  )}
                >
                  <span className={cn("grid h-7 w-10 place-items-center rounded-full", active && "bg-accent")}>
                    <item.icon size={20} />
                  </span>
                  <span className="[overflow-wrap:anywhere]">{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              aria-controls="mobile-more"
              className={cn(
                "flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-center text-xs font-bold leading-tight transition-colors",
                mobileMoreItems.some((item) => isActivePath(pathname, item.href)) ? "text-primary" : "text-muted-foreground hover:bg-secondary"
              )}
            >
              <span
                className={cn(
                  "grid h-7 w-10 place-items-center rounded-full",
                  mobileMoreItems.some((item) => isActivePath(pathname, item.href)) && "bg-accent"
                )}
              >
                <MoreHorizontal size={20} />
              </span>
              Lainnya
            </button>
          </div>
        </nav>

        {/* Sheet "Lainnya" mobile */}
        {moreOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" role="presentation">
            <div className="absolute inset-0 bg-[#21132e]/50" onClick={() => setMoreOpen(false)} aria-hidden="true" />
            <div
              id="mobile-more"
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-more-title"
              className="absolute inset-x-0 bottom-0 mx-auto max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-[24px] border border-border bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-xl"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 id="mobile-more-title" className="text-xl font-extrabold">Menu Lainnya</h2>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Tutup menu lainnya"
                  className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"
                >
                  <X size={19} />
                </button>
              </div>
              <div className="grid gap-1.5">
                {mobileMoreItems.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-14 items-center gap-3 rounded-xl px-2 text-left text-sm font-bold",
                        active ? "bg-secondary text-primary" : "hover:bg-secondary"
                      )}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                        <item.icon size={19} />
                      </span>
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight size={16} />
                    </Link>
                  );
                })}
              </div>
              <div className="mt-3 border-t border-border pt-3 space-y-1">
                <EnablePushButton />
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 text-left text-sm font-bold text-muted-foreground hover:bg-secondary"
                >
                  <LogOut size={19} />
                  Keluar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PersonalModeProvider>
  );
}

function SidebarLink({
  item,
  active,
}: {
  item: (typeof navItems)[number];
  active: boolean;
}) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm transition-colors",
        active ? "bg-accent font-extrabold text-primary" : "font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground"
      )}
    >
      <item.icon size={19} />
      <span>{item.label}</span>
      {active && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" />}
    </Link>
  );
}
