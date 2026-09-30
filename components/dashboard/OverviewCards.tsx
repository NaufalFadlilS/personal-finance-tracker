"use client";

import React from "react";
import { formatIDR } from "@/lib/formatting/currency";
import {
  TrendingUp,
  TrendingDown,
  Scale,
  Wallet as WalletIcon,
} from "lucide-react";

interface OverviewCardsProps {
  totalBalance: number;
  monthIncome: number;
  monthExpense: number;
  monthNet: number;
  todayIncome: number;
  todayExpense: number;
  todayNet: number;
}

export function OverviewCards({
  totalBalance,
  monthIncome,
  monthExpense,
  monthNet,
  todayIncome,
  todayExpense,
  todayNet,
}: OverviewCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Balance Card */}
      <div className="glass-card rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Saldo Bersih
          </span>
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <WalletIcon className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div
            id="dashboard-total-balance"
            className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
              totalBalance < 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-slate-100"
            }`}
          >
            {formatIDR(totalBalance)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <span>Hari ini net:</span>
            <span className={`font-semibold ${todayNet >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              {formatIDR(todayNet, { showSign: true })}
            </span>
          </p>
        </div>
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-sky-500/5 rounded-full pointer-events-none blur-2xl" />
      </div>

      {/* Pemasukan Bulan Ini */}
      <div className="glass-card rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pemasukan (Bulan Ini)
          </span>
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div
            id="dashboard-month-income"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400"
          >
            {formatIDR(monthIncome)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Hari ini: <span className="font-semibold text-emerald-600">{formatIDR(todayIncome)}</span>
          </p>
        </div>
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/5 rounded-full pointer-events-none blur-2xl" />
      </div>

      {/* Pengeluaran Bulan Ini */}
      <div className="glass-card rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pengeluaran (Bulan Ini)
          </span>
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div
            id="dashboard-month-expense"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-rose-600 dark:text-rose-400"
          >
            {formatIDR(monthExpense)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Hari ini: <span className="font-semibold text-rose-600">{formatIDR(todayExpense)}</span>
          </p>
        </div>
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-rose-500/5 rounded-full pointer-events-none blur-2xl" />
      </div>

      {/* Arus Kas Bersih (Net) */}
      <div className="glass-card rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Arus Kas Bersih (Bulan Ini)
          </span>
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Scale className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div
            id="dashboard-month-net"
            className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
              monthNet >= 0
                ? "text-sky-600 dark:text-sky-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {formatIDR(monthNet, { showSign: true })}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {monthNet >= 0 ? "Surplus kas bulan ini" : "Defisit kas bulan ini"}
          </p>
        </div>
        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-500/5 rounded-full pointer-events-none blur-2xl" />
      </div>
    </div>
  );
}
