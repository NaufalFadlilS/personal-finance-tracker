"use client";

import React from "react";
import Link from "next/link";
import { DebtReceivable, DebtReceivablePayment } from "@/lib/types/finance";
import { calculateDebtSummary } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { CreditCard, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface DebtWidgetProps {
  items: DebtReceivable[];
  payments: DebtReceivablePayment[];
}

export function DebtWidget({ items, payments }: DebtWidgetProps) {
  const summary = calculateDebtSummary(items, payments);

  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <CreditCard className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Hutang & Piutang
          </h3>
        </div>
        <Link
          href="/debts"
          className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-700 flex items-center gap-0.5"
        >
          Rincian <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Piutang (Receivable) */}
        <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium mb-1">
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Piutang (Hak Kita)</span>
          </div>
          <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
            {formatIDR(summary.totalReceivable)}
          </div>
          <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400/70 mt-0.5">
            Uang di pihak lain
          </p>
        </div>

        {/* Hutang (Debt) */}
        <div className="p-3.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
          <div className="flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-400 font-medium mb-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Hutang (Kewajiban)</span>
          </div>
          <div className="text-lg font-bold text-rose-700 dark:text-rose-300">
            {formatIDR(summary.totalDebt)}
          </div>
          <p className="text-[10px] text-rose-600/80 dark:text-rose-400/70 mt-0.5">
            Kewajiban dibayar
          </p>
        </div>
      </div>
    </div>
  );
}
