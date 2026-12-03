"use client";

import React from "react";
import Link from "next/link";
import { Transaction, Category } from "@/lib/types/finance";
import { calculateCategoryBreakdown } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { ArrowUpRight } from "lucide-react";

export interface CategoryBreakdownWidgetProps {
  transactions: Transaction[];
  categories: Category[];
}

export function CategoryBreakdownWidget({
  transactions,
  categories,
}: CategoryBreakdownWidgetProps) {
  const breakdown = calculateCategoryBreakdown(transactions, categories, "EXPENSE");
  const topCategories = breakdown.slice(0, 4);

  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Pengeluaran per Kategori
          </h3>
          <p className="text-xs text-text-tertiary">
            Distribusi alokasi dana bulan ini
          </p>
        </div>
        <Link
          href="/reports"
          className="text-xs font-medium text-accent hover:underline flex items-center gap-0.5"
        >
          Laporan <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* List */}
      <div className="divide-y divide-border flex-1 pt-1">
        {topCategories.length === 0 ? (
          <div className="py-8 text-center text-xs text-text-tertiary">
            Belum ada pengeluaran tercatat bulan ini.
          </div>
        ) : (
          topCategories.map((item) => (
            <div key={item.categoryId} className="py-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-text-primary flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-xs"
                    style={{ backgroundColor: item.color || "#314E72" }}
                  />
                  <span>{item.categoryName}</span>
                </span>
                <span className="font-semibold text-text-primary tabular-nums">
                  {formatIDR(item.amount)}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-xs bg-surface-muted overflow-hidden">
                <div
                  className="h-full rounded-xs transition-all"
                  style={{
                    width: `${Math.min(100, item.percentage)}%`,
                    backgroundColor: item.color || "#314E72",
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-text-tertiary tabular-nums">
                <span>{item.percentage}% dari total pengeluaran</span>
                <span>{formatIDR(item.amount)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
