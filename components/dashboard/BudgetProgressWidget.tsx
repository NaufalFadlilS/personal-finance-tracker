"use client";

import React from "react";
import Link from "next/link";
import { Budget, Transaction, Category } from "@/lib/types/finance";
import { calculateBudgetUsage } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { Layers, ArrowUpRight, AlertTriangle } from "lucide-react";

interface BudgetProgressWidgetProps {
  budgets: Budget[];
  transactions: Transaction[];
  categories: Category[];
}

export function BudgetProgressWidget({
  budgets,
  transactions,
  categories,
}: BudgetProgressWidgetProps) {
  const categoryMap = new Map<string, Category>();
  for (const c of categories) {
    categoryMap.set(c.id, c);
  }

  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Layers className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Budget Bulanan
          </h3>
        </div>
        <Link
          href="/budgets"
          className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-700 flex items-center gap-0.5"
        >
          Kelola <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-4">
        {budgets.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            Belum ada budget bulanan yang diset.
          </div>
        ) : (
          budgets.slice(0, 4).map((b) => {
            const cat = categoryMap.get(b.categoryId);
            const usage = calculateBudgetUsage(b, transactions);

            return (
              <div key={b.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    {cat?.name || "Kategori"}
                    {usage.isOverBudget && (
                      <span className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="w-3 h-3" /> Melebihi
                      </span>
                    )}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {formatIDR(usage.spent)}
                    </span>{" "}
                    / {formatIDR(b.amount)}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      usage.isOverBudget
                        ? "bg-rose-500"
                        : usage.percentage > 80
                        ? "bg-amber-500"
                        : "bg-sky-500"
                    }`}
                    style={{ width: `${Math.min(100, usage.percentage)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{usage.percentage}% Terpakai</span>
                  <span>
                    Sisa:{" "}
                    <span
                      className={`font-medium ${
                        usage.remaining < 0 ? "text-rose-500 font-semibold" : ""
                      }`}
                    >
                      {formatIDR(usage.remaining)}
                    </span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
