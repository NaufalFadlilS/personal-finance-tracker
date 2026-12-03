"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFinance } from "@/lib/context/FinanceContext";
import { SyncStatus } from "./SyncStatus";
import {
  LayoutDashboard,
  ArrowLeftRight,
  WalletCards,
  Layers,
  CreditCard,
  Target,
  BarChart3,
  Tag,
  RotateCw,
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const { isOnline, syncStatus, pendingCount, triggerSync } = useFinance();

  const primaryNav = [
    { href: "/", label: "Ringkasan", icon: LayoutDashboard },
    { href: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
    { href: "/wallets", label: "Dompet", icon: WalletCards },
    { href: "/budgets", label: "Budget", icon: Layers },
    { href: "/debts", label: "Hutang & Piutang", icon: CreditCard },
    { href: "/savings-goals", label: "Target Tabungan", icon: Target },
    { href: "/reports", label: "Laporan", icon: BarChart3 },
  ];

  const secondaryNav = [
    { href: "/categories", label: "Kategori", icon: Tag },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 bg-surface border-r border-border select-none z-30">
      {/* Brand Wordmark (DESIGN Section 9: Wordmark sederhana) */}
      <div className="h-16 px-6 flex items-center border-b border-border">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-extrabold text-base tracking-widest text-text-primary">
            FINTRACK
          </span>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-text-tertiary">
            Buku Kas
          </span>
        </Link>
      </div>

      {/* Primary Navigation List */}
      <div className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
          Menu Utama
        </div>
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                isActive
                  ? "bg-accent-soft text-accent font-semibold"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-muted"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0 stroke-[1.8]" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Secondary Divider */}
        <div className="pt-4 pb-1">
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
            Pengaturan
          </div>
          {secondaryNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent-soft text-accent font-semibold"
                    : "text-text-secondary hover:text-text-primary hover:bg-surface-muted"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0 stroke-[1.8]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Sync Status Footer */}
      <div className="p-3 border-t border-border bg-surface-muted/30">
        <div className="flex items-center justify-between gap-2 p-2 rounded-md bg-surface border border-border">
          <SyncStatus
            isOnline={isOnline}
            syncStatus={syncStatus}
            pendingCount={pendingCount}
            onSyncNow={triggerSync}
          />
          <button
            type="button"
            onClick={triggerSync}
            disabled={syncStatus === "SYNCING" || !isOnline}
            title="Sinkronkan data manual"
            className="p-1 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface-muted disabled:opacity-40"
          >
            <RotateCw
              className={`w-3.5 h-3.5 ${
                syncStatus === "SYNCING" ? "animate-spin text-accent" : ""
              }`}
            />
          </button>
        </div>
      </div>
    </aside>
  );
}
