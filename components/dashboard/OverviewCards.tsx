"use client";

import React from "react";
import { formatIDR } from "@/lib/formatting/currency";
import { MoneyDisplay } from "../ui/MoneyDisplay";
import { Plus, Minus, ArrowUpRight, ArrowDownRight } from "lucide-react";

export interface OverviewCardsProps {
  totalBalance: number;
  monthIncome: number;
  monthExpense: number;
  monthNet: number;
  todayIncome: number;
  todayExpense: number;
  todayNet: number;
  onOpenAddModal: (type?: "EXPENSE" | "INCOME" | "TRANSFER") => void;
}

export function OverviewCards({
  totalBalance,
  monthIncome,
  monthExpense,
  monthNet,
  todayIncome,
  todayExpense,
  todayNet,
  onOpenAddModal,
}: OverviewCardsProps) {
  // Contextual greeting based on hour (WIB)
  const hour = new Date().getHours();
  let greeting = "Selamat malam";
  if (hour >= 5 && hour < 11) greeting = "Selamat pagi";
  else if (hour >= 11 && hour < 15) greeting = "Selamat siang";
  else if (hour >= 15 && hour < 19) greeting = "Selamat sore";

  const isNetPositive = monthNet >= 0;

  return (
    <div className="bg-surface border border-border rounded-lg p-5 sm:p-6 space-y-5">
      {/* Contextual Greeting & Period (DESIGN.md Section 11) */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
            {greeting}
          </span>
          <h2 className="text-sm font-medium text-text-secondary mt-0.5">
            Total Saldo Bersih Seluruh Dompet
          </h2>

          {/* Balance with largest visual weight (DESIGN.md Section 4 & 10) */}
          <div className="mt-1 flex items-baseline gap-3 flex-wrap">
            <MoneyDisplay
              id="dashboard-total-balance"
              amount={totalBalance}
              type="balance"
              size="display"
              showBelowZeroTag
            />
            {/* Subtle trend */}
            <span
              className={`text-xs font-medium tabular-nums flex items-center gap-0.5 ${
                isNetPositive ? "text-income" : "text-expense"
              }`}
            >
              {isNetPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              {formatIDR(monthNet, { showSign: true, useMinusSignChar: true })}{" "}
              bulan ini
            </span>
          </div>
        </div>

        {/* Quick action buttons (DESIGN.md Section 1.2 & 10) */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            id="btn-quick-expense"
            onClick={() => onOpenAddModal("EXPENSE")}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-border bg-surface text-text-primary hover:bg-surface-muted hover:border-border-strong shadow-sm active:scale-[0.99]"
          >
            <Minus className="w-3.5 h-3.5 text-expense stroke-[2]" />
            <span>Catat Pengeluaran</span>
          </button>
          <button
            type="button"
            id="btn-quick-income"
            onClick={() => onOpenAddModal("INCOME")}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-border bg-surface text-text-primary hover:bg-surface-muted hover:border-border-strong shadow-sm active:scale-[0.99]"
          >
            <Plus className="w-3.5 h-3.5 text-income stroke-[2]" />
            <span>Catat Pemasukan</span>
          </button>
        </div>
      </div>

      {/* Monthly Cash Flow Metric Strip (Dense, Scannable Numbers) */}
      <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary block">
            Pemasukan Bulan Ini
          </span>
          <MoneyDisplay
            id="dashboard-month-income"
            amount={monthIncome}
            type="income"
            size="title"
            showSign={false}
            className="mt-0.5"
          />
          <span className="text-xs text-text-tertiary block mt-0.5 tabular-nums">
            Hari ini: {formatIDR(todayIncome)}
          </span>
        </div>

        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary block">
            Pengeluaran Bulan Ini
          </span>
          <MoneyDisplay
            id="dashboard-month-expense"
            amount={monthExpense}
            type="expense"
            size="title"
            showSign={false}
            className="mt-0.5"
          />
          <span className="text-xs text-text-tertiary block mt-0.5 tabular-nums">
            Hari ini: {formatIDR(todayExpense)}
          </span>
        </div>

        <div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary block">
            Arus Kas Bersih (Net)
          </span>
          <MoneyDisplay
            id="dashboard-month-net"
            amount={monthNet}
            type={isNetPositive ? "income" : "expense"}
            size="title"
            showSign={true}
            className="mt-0.5"
          />
          <span className="text-xs text-text-tertiary block mt-0.5">
            {isNetPositive ? "Surplus kas bulan ini" : "Defisit kas bulan ini"}
          </span>
        </div>
      </div>
    </div>
  );
}
