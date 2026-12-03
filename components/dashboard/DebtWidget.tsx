"use client";

import React from "react";
import Link from "next/link";
import { DebtReceivable, DebtReceivablePayment } from "@/lib/types/finance";
import { calculateDebtSummary } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { ArrowUpRight } from "lucide-react";

export interface DebtWidgetProps {
  items: DebtReceivable[];
  payments: DebtReceivablePayment[];
}

export function DebtWidget({ items, payments }: DebtWidgetProps) {
  const summary = calculateDebtSummary(items, payments);

  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Hutang & Piutang
          </h3>
          <p className="text-xs text-text-tertiary">
            Kewajiban dan hak penagihan
          </p>
        </div>
        <Link
          href="/debts"
          className="text-xs font-medium text-accent hover:underline flex items-center gap-0.5"
        >
          Rincian <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 flex-1">
        {/* Piutang: Money owed to me (DESIGN Section 21) */}
        <div className="p-3.5 rounded-md bg-surface-muted/60 border border-border">
          <span className="text-xs font-medium text-text-secondary block">
            Piutang (Uang di Luar)
          </span>
          <div className="text-base sm:text-lg font-bold text-income tabular-nums mt-1">
            {formatIDR(summary.totalReceivable)}
          </div>
          <p className="text-[11px] text-text-tertiary mt-0.5">
            {items.filter((i) => i.type === "RECEIVABLE" && i.status !== "PAID" && !i.isDeleted).length} pihak berhutang
          </p>
        </div>

        {/* Hutang: Money I owe (DESIGN Section 21) */}
        <div className="p-3.5 rounded-md bg-surface-muted/60 border border-border">
          <span className="text-xs font-medium text-text-secondary block">
            Hutang (Kewajiban Saya)
          </span>
          <div className="text-base sm:text-lg font-bold text-expense tabular-nums mt-1">
            {formatIDR(summary.totalDebt)}
          </div>
          <p className="text-[11px] text-text-tertiary mt-0.5">
            {items.filter((i) => i.type === "DEBT" && i.status !== "PAID" && !i.isDeleted).length} tanggungan aktif
          </p>
        </div>
      </div>
    </div>
  );
}
