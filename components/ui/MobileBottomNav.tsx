"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Layers,
  BarChart3,
  MoreHorizontal,
  WalletCards,
  CreditCard,
  Target,
  Tag,
  X,
} from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const mainLinks = [
    { href: "/", label: "Beranda", icon: LayoutDashboard },
    { href: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
    { href: "/budgets", label: "Budget", icon: Layers },
    { href: "/reports", label: "Laporan", icon: BarChart3 },
  ];

  const moreLinks = [
    { href: "/wallets", label: "Dompet & Rekening", icon: WalletCards, desc: "Kelola akun bank, e-wallet, dan uang tunai" },
    { href: "/debts", label: "Hutang & Piutang", icon: CreditCard, desc: "Pantau uang yang dipinjam atau dipinjamkan" },
    { href: "/savings-goals", label: "Target Tabungan", icon: Target, desc: "Rencanakan dan pantau capaian tabungan" },
    { href: "/categories", label: "Kategori Transaksi", icon: Tag, desc: "Atur kelompok pengeluaran dan pemasukan" },
  ];

  const isMoreActive = moreLinks.some((l) => pathname.startsWith(l.href));

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border px-2 py-1 select-none">
        <div className="grid grid-cols-5 items-center justify-around h-14">
          {mainLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 h-full min-h-[44px] text-[11px] font-medium transition-colors ${
                  isActive
                    ? "text-accent font-semibold"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0 stroke-[1.8]" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}

          {/* 5th item: More / Lainnya */}
          <button
            type="button"
            onClick={() => setIsMoreOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 h-full min-h-[44px] text-[11px] font-medium transition-colors ${
              isMoreActive || isMoreOpen
                ? "text-accent font-semibold"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <MoreHorizontal className="w-5 h-5 flex-shrink-0 stroke-[1.8]" />
            <span className="truncate">Lainnya</span>
          </button>
        </div>
      </nav>

      {/* More Sheet / Drawer */}
      {isMoreOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 animate-fade-in">
          <div className="w-full sm:max-w-md bg-surface border-t sm:border border-border rounded-t-xl sm:rounded-xl shadow-lg p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-semibold text-text-primary">
                  Menu Lainnya
                </h3>
                <p className="text-xs text-text-secondary">
                  Akses modul dan pengaturan FinTrack
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                className="p-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              {moreLinks.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMoreOpen(false)}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                      isActive
                        ? "bg-accent-soft border-accent/30 text-accent"
                        : "border-border/60 hover:bg-surface-muted text-text-primary"
                    }`}
                  >
                    <div className="p-2 rounded-md bg-surface border border-border mt-0.5">
                      <Icon className="w-4 h-4 text-accent" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-text-primary">
                        {item.label}
                      </h4>
                      <p className="text-xs text-text-secondary mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
