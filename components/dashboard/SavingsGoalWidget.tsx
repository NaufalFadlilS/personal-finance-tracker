"use client";

import React from "react";
import Link from "next/link";
import { SavingsGoal, SavingsGoalContribution } from "@/lib/types/finance";
import { calculateSavingsGoalProgress } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { Target, ArrowUpRight, CheckCircle2 } from "lucide-react";

interface SavingsGoalWidgetProps {
  goals: SavingsGoal[];
  contributions: SavingsGoalContribution[];
}

export function SavingsGoalWidget({ goals, contributions }: SavingsGoalWidgetProps) {
  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Target className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Target Tabungan
          </h3>
        </div>
        <Link
          href="/savings-goals"
          className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-700 flex items-center gap-0.5"
        >
          Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-4">
        {goals.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            Belum ada target tabungan yang dibuat.
          </div>
        ) : (
          goals.slice(0, 3).map((g) => {
            const progress = calculateSavingsGoalProgress(g, contributions);

            return (
              <div key={g.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    {g.name}
                    {progress.isAchieved && (
                      <span className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> Tercapai
                      </span>
                    )}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {formatIDR(progress.currentAmount)} / {formatIDR(g.targetAmount)}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      progress.isAchieved ? "bg-emerald-500" : "bg-gradient-to-r from-sky-500 to-indigo-500"
                    }`}
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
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
