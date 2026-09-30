"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PieChart, ArrowLeftRight, Plus, FileText, WalletCards } from "lucide-react";

interface BottomNavProps {
  onOpenAddModal: () => void;
}

export function BottomNav({ onOpenAddModal }: BottomNavProps) {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Home", icon: PieChart },
    { href: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
    { href: "/reports", label: "Laporan", icon: FileText },
    { href: "/wallets", label: "Dompet", icon: WalletCards },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-3 py-2">
      <div className="flex items-center justify-around relative">
        {/* Left items */}
        {links.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? "text-sky-600 dark:text-sky-400 font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Center Floating Plus Button */}
        <div className="relative -top-5">
          <button
            id="mobile-fab-add"
            onClick={onOpenAddModal}
            className="w-13 h-13 p-3.5 rounded-full bg-gradient-to-tr from-sky-600 to-indigo-600 text-white shadow-lg shadow-sky-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
            aria-label="Tambah Transaksi"
          >
            <Plus className="w-7 h-7 stroke-[2.5]" />
          </button>
        </div>

        {/* Right items */}
        {links.slice(2, 4).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? "text-sky-600 dark:text-sky-400 font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
