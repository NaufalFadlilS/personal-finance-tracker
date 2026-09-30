"use client";

import React from "react";
import { Transaction } from "@/lib/types/finance";
import { formatIDR } from "@/lib/formatting/currency";
import { getWeekDates, getTodayDateString } from "@/lib/dates/dates";
import { BarChart3 } from "lucide-react";

interface CashFlowChartProps {
  transactions: Transaction[];
}

export function CashFlowChart({ transactions }: CashFlowChartProps) {
  const today = getTodayDateString();
  const weekDays = getWeekDates(today);

  // Group transactions for the current week days
  const chartData = weekDays.map((d) => {
    const dayTx = transactions.filter(
      (tx) => !tx.isDeleted && tx.transactionDate === d.date
    );
    const income = dayTx
      .filter((tx) => tx.type === "INCOME")
      .reduce((acc, tx) => acc + tx.amount, 0);
    const expense = dayTx
      .filter((tx) => tx.type === "EXPENSE")
      .reduce((acc, tx) => acc + tx.amount, 0);

    return {
      date: d.date,
      dayName: d.dayName.slice(0, 3), // e.g. "Sen", "Sel", "Rab"
      income,
      expense,
      isToday: d.date === today,
    };
  });

  const maxVal = Math.max(
    ...chartData.map((d) => Math.max(d.income, d.expense)),
    100000 // default minimum height floor
  );

  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Tren Arus Kas Mingguan
            </h3>
            <p className="text-[11px] text-slate-400">
              Senin — Minggu ({weekDays[0].date} s/d {weekDays[6].date})
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            <span className="text-slate-600 dark:text-slate-400">Pemasukan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            <span className="text-slate-600 dark:text-slate-400">Pengeluaran</span>
          </div>
        </div>
      </div>

      {/* SVG / Bar Chart Representation */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4 border-b border-slate-100 dark:border-slate-800">
        {chartData.map((d) => {
          const incHeight = maxVal > 0 ? (d.income / maxVal) * 100 : 0;
          const expHeight = maxVal > 0 ? (d.expense / maxVal) * 100 : 0;

          return (
            <div key={d.date} className="flex flex-col items-center h-full justify-end group">
              {/* Bars container */}
              <div className="flex items-end justify-center gap-1 w-full h-full pb-1">
                {/* Income Bar */}
                <div
                  className="w-2.5 sm:w-3.5 rounded-t-sm bg-emerald-500/90 group-hover:bg-emerald-500 transition-all relative"
                  style={{ height: `${Math.max(4, incHeight)}%` }}
                  title={`${d.dayName} Income: ${formatIDR(d.income)}`}
                />
                {/* Expense Bar */}
                <div
                  className="w-2.5 sm:w-3.5 rounded-t-sm bg-rose-500/90 group-hover:bg-rose-500 transition-all relative"
                  style={{ height: `${Math.max(4, expHeight)}%` }}
                  title={`${d.dayName} Expense: ${formatIDR(d.expense)}`}
                />
              </div>

              {/* Day label */}
              <span
                className={`mt-2 text-[11px] font-medium ${
                  d.isToday
                    ? "font-bold text-sky-600 dark:text-sky-400"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {d.dayName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
