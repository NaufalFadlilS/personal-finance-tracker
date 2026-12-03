"use client";

import React from "react";
import Link from "next/link";
import { SavingsGoal, SavingsGoalContribution } from "@/lib/types/finance";
import { calculateSavingsGoalProgress } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { ArrowUpRight } from "lucide-react";

export interface SavingsGoalWidgetProps {
  goals: SavingsGoal[];
  contributions: SavingsGoalContribution[];
}

export function SavingsGoalWidget({ goals, contributions }: SavingsGoalWidgetProps) {
  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Target Tabungan
          </h3>
          <p className="text-xs text-text-tertiary">
            Perkembangan alokasi tabungan
          </p>
        </div>
        <Link
          href="/savings-goals"
          className="text-xs font-medium text-accent hover:underline flex items-center gap-0.5"
        >
          Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-border flex-1 pt-1">
        {goals.length === 0 ? (
          <div className="py-8 text-center text-xs text-text-tertiary">
            Belum ada target tabungan yang dibuat.
          </div>
        ) : (
          goals.slice(0, 3).map((g) => {
            const progress = calculateSavingsGoalProgress(g, contributions);

            return (
              <div key={g.id} className="py-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-text-primary flex items-center gap-1.5">
                    {g.name}
                    {progress.isAchieved && (
                      <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-xs bg-income-soft text-income border border-income/20">
                        Tercapai
                      </span>
                    )}
                  </span>
                  <span className="text-text-secondary tabular-nums">
                    <span className="font-semibold text-text-primary">
                      {formatIDR(progress.currentAmount)}
                    </span>{" "}
                    / {formatIDR(g.targetAmount)}
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-xs bg-surface-muted overflow-hidden">
                  <div
                    className={`h-full rounded-xs transition-all ${
                      progress.isAchieved ? "bg-income" : "bg-accent"
                    }`}
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-text-tertiary tabular-nums">
                  <span>{progress.percentage}% terkumpul</span>
                  <span>Sisa: {formatIDR(progress.remaining)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
