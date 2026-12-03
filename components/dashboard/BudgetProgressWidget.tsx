"use client";

import React from "react";
import Link from "next/link";
import { Budget, Transaction, Category } from "@/lib/types/finance";
import { calculateBudgetUsage } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { ArrowUpRight } from "lucide-react";

export interface BudgetProgressWidgetProps {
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
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Status Budget Bulan Ini
          </h3>
          <p className="text-xs text-text-tertiary">
            Batas pengeluaran per kategori
          </p>
        </div>
        <Link
          href="/budgets"
          className="text-xs font-medium text-accent hover:underline flex items-center gap-0.5"
        >
          Kelola <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Progress list (DESIGN Section 19 & 20) */}
      <div className="divide-y divide-border flex-1 pt-1">
        {budgets.length === 0 ? (
          <div className="py-8 text-center text-xs text-text-tertiary">
            Belum ada budget yang diset bulan ini.
          </div>
        ) : (
          budgets.slice(0, 4).map((b) => {
            const cat = categoryMap.get(b.categoryId);
            const usage = calculateBudgetUsage(b, transactions);

            // Status color according to DESIGN Section 19
            let barColor = "bg-accent";
            let statusText = "normal";
            if (usage.isOverBudget) {
              barColor = "bg-expense";
              statusText = "melebihi";
            } else if (usage.percentage >= 90) {
              barColor = "bg-warning";
              statusText = "waspada";
            } else if (usage.percentage >= 70) {
              barColor = "bg-warning/80";
              statusText = "perhatian";
            }

            return (
              <div key={b.id} className="py-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text-primary">
                    {cat?.name || "Kategori"}
                  </span>
                  <span className="text-text-secondary tabular-nums">
                    <span className="font-semibold text-text-primary">
                      {formatIDR(usage.spent)}
                    </span>{" "}
                    / {formatIDR(b.amount)}
                  </span>
                </div>

                {/* Progress bar with 4px height and calm radius */}
                <div className="w-full h-1.5 rounded-xs bg-surface-muted overflow-hidden">
                  <div
                    className={`h-full rounded-xs transition-all ${barColor}`}
                    style={{ width: `${Math.min(100, usage.percentage)}%` }}
                  />
                </div>

                {/* Usage & Remaining */}
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span
                    className={
                      usage.isOverBudget
                        ? "text-expense font-semibold"
                        : "text-text-tertiary"
                    }
                  >
                    {usage.percentage}% terpakai
                  </span>
                  <span className="text-text-secondary">
                    {usage.remaining >= 0 ? (
                      <>Sisa: {formatIDR(usage.remaining)}</>
                    ) : (
                      <span className="text-expense font-medium">
                        Lebih {formatIDR(Math.abs(usage.remaining))}
                      </span>
                    )}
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
