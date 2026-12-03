"use client";

import React from "react";
import { Transaction } from "@/lib/types/finance";
import { formatIDR } from "@/lib/formatting/currency";
import { getWeekDates, getTodayDateString } from "@/lib/dates/dates";

export interface CashFlowChartProps {
  transactions: Transaction[];
}

export function CashFlowChart({ transactions }: CashFlowChartProps) {
  const today = getTodayDateString();
  const weekDays = getWeekDates(today);

  // Group transactions for the current week days (Senin -> Minggu)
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
      dayName: d.dayName.slice(0, 3), // "Sen", "Sel", "Rab"...
      income,
      expense,
      isToday: d.date === today,
    };
  });

  const totalWeekIncome = chartData.reduce((acc, d) => acc + d.income, 0);
  const totalWeekExpense = chartData.reduce((acc, d) => acc + d.expense, 0);
  const totalWeekNet = totalWeekIncome - totalWeekExpense;

  const maxVal = Math.max(
    ...chartData.map((d) => Math.max(d.income, d.expense)),
    100000
  );

  return (
    <div className="bg-surface border border-border rounded-lg p-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Arus Kas Mingguan
          </h3>
          <p className="text-xs text-text-tertiary">
            Senin–Minggu ({weekDays[0].date} s/d {weekDays[6].date})
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-income" />
            <span className="text-text-secondary">Pemasukan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-expense" />
            <span className="text-text-secondary">Pengeluaran</span>
          </div>
        </div>
      </div>

      {/* Week summary numbers strip (DESIGN Section 10) */}
      <div className="grid grid-cols-3 gap-2 py-2.5 px-3 mb-4 rounded-md bg-surface-muted/50 border border-border text-xs tabular-nums">
        <div>
          <span className="text-text-tertiary text-[10px] block uppercase font-medium">
            Masuk
          </span>
          <span className="font-semibold text-income">
            {formatIDR(totalWeekIncome)}
          </span>
        </div>
        <div>
          <span className="text-text-tertiary text-[10px] block uppercase font-medium">
            Keluar
          </span>
          <span className="font-semibold text-expense">
            {formatIDR(totalWeekExpense)}
          </span>
        </div>
        <div>
          <span className="text-text-tertiary text-[10px] block uppercase font-medium">
            Bersih
          </span>
          <span
            className={`font-semibold ${
              totalWeekNet >= 0 ? "text-income" : "text-expense"
            }`}
          >
            {formatIDR(totalWeekNet, { showSign: true, useMinusSignChar: true })}
          </span>
        </div>
      </div>

      {/* Bar Chart Representation */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-40 pt-4 border-b border-border">
        {chartData.map((d) => {
          const incHeight = maxVal > 0 ? (d.income / maxVal) * 100 : 0;
          const expHeight = maxVal > 0 ? (d.expense / maxVal) * 100 : 0;

          return (
            <div
              key={d.date}
              className="flex flex-col items-center h-full justify-end group"
            >
              <div className="flex items-end justify-center gap-1 w-full h-full pb-1">
                {/* Income Bar */}
                <div
                  className="w-2 sm:w-3 rounded-t-xs bg-income hover:opacity-90 transition-all"
                  style={{ height: `${Math.max(3, incHeight)}%` }}
                  title={`${d.dayName} Pemasukan: ${formatIDR(d.income)}`}
                />
                {/* Expense Bar */}
                <div
                  className="w-2 sm:w-3 rounded-t-xs bg-expense hover:opacity-90 transition-all"
                  style={{ height: `${Math.max(3, expHeight)}%` }}
                  title={`${d.dayName} Pengeluaran: ${formatIDR(d.expense)}`}
                />
              </div>

              {/* Day label */}
              <span
                className={`mt-2 text-[11px] tabular-nums font-medium ${
                  d.isToday
                    ? "font-bold text-accent underline underline-offset-2"
                    : "text-text-tertiary"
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
