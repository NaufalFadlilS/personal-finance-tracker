"use client";

import React, { useState, useMemo } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import {
  calculateDailySummary,
  calculateWeeklySummary,
  calculateMonthlySummary,
  calculateFinancialSummary,
  calculateCategoryBreakdown,
} from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import {
  getTodayDateString,
  getCurrentMonthAndYear,
  formatDisplayDate,
  INDONESIAN_MONTHS,
} from "@/lib/dates/dates";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Calendar, BarChart3, ChevronLeft, ChevronRight } from "lucide-react";

export default function ReportsPage() {
  const { transactions, categories, transfers } = useFinance();

  const [activeTab, setActiveTab] = useState<"DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM">("MONTHLY");

  // Dates state
  const today = getTodayDateString();
  const current = getCurrentMonthAndYear();

  const [dailyDate, setDailyDate] = useState<string>(today);
  const [weeklyDate, setWeeklyDate] = useState<string>(today);
  const [monthlyMonth, setMonthlyMonth] = useState<number>(current.month);
  const [monthlyYear, setMonthlyYear] = useState<number>(current.year);
  const [customStart, setCustomStart] = useState<string>(today);
  const [customEnd, setCustomEnd] = useState<string>(today);

  // Daily report calculation
  const dailyReport = useMemo(() => {
    return calculateDailySummary(dailyDate, transactions, categories, transfers);
  }, [dailyDate, transactions, categories, transfers]);

  // Weekly report calculation (Monday -> Sunday)
  const weeklyReport = useMemo(() => {
    return calculateWeeklySummary(weeklyDate, transactions, categories);
  }, [weeklyDate, transactions, categories]);

  // Monthly report calculation
  const monthlyReport = useMemo(() => {
    return calculateMonthlySummary(monthlyMonth, monthlyYear, transactions, categories);
  }, [monthlyMonth, monthlyYear, transactions, categories]);

  // Custom report calculation
  const customReport = useMemo(() => {
    const filteredTx = transactions.filter(
      (tx) => !tx.isDeleted && tx.transactionDate >= customStart && tx.transactionDate <= customEnd
    );
    const summary = calculateFinancialSummary(filteredTx);
    const expBreakdown = calculateCategoryBreakdown(filteredTx, categories, "EXPENSE");
    const incBreakdown = calculateCategoryBreakdown(filteredTx, categories, "INCOME");
    const filteredTr = transfers.filter(
      (tr) => !tr.isDeleted && tr.transferDate >= customStart && tr.transferDate <= customEnd
    );
    const transfersTotal = filteredTr.reduce((acc, tr) => acc + tr.amount, 0);

    return {
      summary,
      expBreakdown,
      incBreakdown,
      transfersTotal,
      txCount: filteredTx.length,
    };
  }, [customStart, customEnd, transactions, categories, transfers]);

  // Selected period totals
  let periodIncome = 0;
  let periodExpense = 0;
  let periodNet = 0;
  let periodTransfer = 0;

  if (activeTab === "DAILY") {
    periodIncome = dailyReport.income;
    periodExpense = dailyReport.expense;
    periodNet = dailyReport.netCashFlow;
    periodTransfer = dailyReport.transfersTotal || 0;
  } else if (activeTab === "WEEKLY") {
    periodIncome = weeklyReport.income;
    periodExpense = weeklyReport.expense;
    periodNet = weeklyReport.netCashFlow;
  } else if (activeTab === "MONTHLY") {
    periodIncome = monthlyReport.income;
    periodExpense = monthlyReport.expense;
    periodNet = monthlyReport.netCashFlow;
  } else if (activeTab === "CUSTOM") {
    periodIncome = customReport.summary.income;
    periodExpense = customReport.summary.expense;
    periodNet = customReport.summary.netCashFlow;
    periodTransfer = customReport.transfersTotal;
  }

  // Prev/next month handlers for monthly view
  const handlePrevMonth = () => {
    if (monthlyMonth === 1) {
      setMonthlyMonth(12);
      setMonthlyYear(monthlyYear - 1);
    } else {
      setMonthlyMonth(monthlyMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (monthlyMonth === 12) {
      setMonthlyMonth(1);
      setMonthlyYear(monthlyYear + 1);
    } else {
      setMonthlyMonth(monthlyMonth + 1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (DESIGN Section 23) */}
      <PageHeader
        title="Laporan Keuangan"
        description="Ruang analisis arus kas, distribusi kategori pengeluaran, dan pola pergerakan finansial"
      />

      {/* Period Switcher (DESIGN Section 23: [Daily] [Weekly] [Monthly] [Custom]) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-surface-muted border border-border rounded-md w-full sm:w-max">
          {(
            [
              { key: "DAILY", label: "Harian" },
              { key: "WEEKLY", label: "Mingguan (Sen–Min)" },
              { key: "MONTHLY", label: "Bulanan" },
              { key: "CUSTOM", label: "Rentang Kustom" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
                activeTab === tab.key
                  ? "bg-surface text-text-primary font-semibold shadow-sm border border-border/80"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Month Navigation if Monthly (DESIGN Section 23: September 2026 < >) */}
        {activeTab === "MONTHLY" && (
          <div className="flex items-center gap-2 self-start sm:self-auto text-xs">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-md border border-border bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-muted"
              title="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-text-primary min-w-[130px] text-center">
              {INDONESIAN_MONTHS[monthlyMonth - 1]} {monthlyYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-md border border-border bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-muted"
              title="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Date Controls (DESIGN Section 24: full width on mobile, contextual) */}
      <div className="p-3.5 rounded-lg bg-surface border border-border text-xs">
        {activeTab === "DAILY" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-text-secondary font-medium">Pilih Tanggal:</span>
            <input
              type="date"
              value={dailyDate}
              onChange={(e) => setDailyDate(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            />
            <span className="text-text-tertiary ml-2">
              {formatDisplayDate(dailyDate)}
            </span>
          </div>
        )}

        {activeTab === "WEEKLY" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-text-secondary font-medium">Tanggal Acuan Minggu:</span>
            <input
              type="date"
              value={weeklyDate}
              onChange={(e) => setWeeklyDate(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            />
            <span className="text-text-tertiary ml-2">
              Periode (Senin–Minggu): <strong className="text-text-primary">{formatDisplayDate(weeklyReport.startDate)}</strong> s/d{" "}
              <strong className="text-text-primary">{formatDisplayDate(weeklyReport.endDate)}</strong>
            </span>
          </div>
        )}

        {activeTab === "MONTHLY" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-text-secondary font-medium">Pilih Periode:</span>
            <select
              value={monthlyMonth}
              onChange={(e) => setMonthlyMonth(parseInt(e.target.value, 10))}
              className="px-2.5 py-1 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            >
              {INDONESIAN_MONTHS.map((m, idx) => (
                <option key={idx} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={monthlyYear}
              onChange={(e) => setMonthlyYear(parseInt(e.target.value, 10))}
              className="px-2.5 py-1 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            >
              {[2025, 2026, 2027, 2028].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeTab === "CUSTOM" && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-text-secondary font-medium">Rentang:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            />
            <span className="text-text-tertiary">s/d</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Summary Strip (DESIGN Section 23: Income, Expense, Net) */}
      <div className="p-5 rounded-lg bg-surface border border-border grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4 tabular-nums">
        <div>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-text-tertiary block">
            Pemasukan Periode
          </span>
          <span className="text-xl sm:text-2xl font-bold text-income mt-1 block">
            + {formatIDR(periodIncome)}
          </span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-text-tertiary block">
            Pengeluaran Periode
          </span>
          <span className="text-xl sm:text-2xl font-bold text-expense mt-1 block">
            − {formatIDR(periodExpense)}
          </span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-text-tertiary block">
            Arus Kas Bersih (Net)
          </span>
          <span
            className={`text-xl sm:text-2xl font-bold mt-1 block ${
              periodNet >= 0 ? "text-income" : "text-expense"
            }`}
          >
            {formatIDR(periodNet, { showSign: true, useMinusSignChar: true })}
          </span>
        </div>

        {(periodTransfer > 0 || activeTab === "DAILY" || activeTab === "CUSTOM") && (
          <div>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-text-tertiary block">
              Mutasi Transfer Antar-Dompet
            </span>
            <span className="text-xl sm:text-2xl font-bold text-text-primary mt-1 block">
              {formatIDR(periodTransfer)}
            </span>
            <span className="text-[11px] text-text-tertiary">
              Tidak memengaruhi total saldo kas
            </span>
          </div>
        )}
      </div>

      {/* Primary Visualizations & Tables (DESIGN Section 23 & 38) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Category Breakdown */}
        <div className="lg:col-span-6 bg-surface border border-border rounded-lg p-5 space-y-4">
          <div className="pb-3 border-b border-border">
            <h3 className="text-sm font-semibold text-text-primary">
              Pengeluaran Berdasarkan Kategori
            </h3>
            <p className="text-xs text-text-tertiary">
              Ke mana alokasi dana paling banyak terpakai
            </p>
          </div>

          {(() => {
            const list =
              activeTab === "DAILY"
                ? dailyReport.expenseByCategory
                : activeTab === "WEEKLY"
                ? weeklyReport.expenseByCategory
                : activeTab === "MONTHLY"
                ? monthlyReport.expenseByCategory
                : customReport.expBreakdown;

            if (list.length === 0) {
              return (
                <div className="py-10 text-center text-xs text-text-tertiary">
                  Tidak ada pengeluaran tercatat pada periode ini.
                </div>
              );
            }

            return (
              <div className="divide-y divide-border pt-1">
                {list.map((item) => (
                  <div key={item.categoryId} className="py-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-text-primary">
                        {item.categoryName}
                      </span>
                      <span className="font-semibold text-text-primary tabular-nums">
                        {formatIDR(item.amount)}{" "}
                        <span className="text-text-tertiary font-normal">
                          ({item.percentage}%)
                        </span>
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-xs bg-surface-muted overflow-hidden">
                      <div
                        className="h-full rounded-xs bg-expense"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>

        {/* Right Column: Daily Breakdown Table & Trend */}
        <div className="lg:col-span-6 bg-surface border border-border rounded-lg p-5 space-y-4">
          <div className="pb-3 border-b border-border">
            <h3 className="text-sm font-semibold text-text-primary">
              Pergerakan Per Hari
            </h3>
            <p className="text-xs text-text-tertiary">
              Pemasukan dan pengeluaran harian sepanjang periode
            </p>
          </div>

          {activeTab === "WEEKLY" ? (
            <div className="divide-y divide-border text-xs tabular-nums">
              {weeklyReport.dailyBreakdown.map((day) => (
                <div
                  key={day.date}
                  className="py-2.5 flex items-center justify-between hover:bg-surface-muted/30 transition-colors"
                >
                  <span className="font-medium text-text-primary">
                    {day.dayName}, {formatDisplayDate(day.date)}
                  </span>
                  <div className="flex items-center gap-4 text-right">
                    <span className="text-income font-medium">
                      {day.income > 0 ? `+ ${formatIDR(day.income)}` : "—"}
                    </span>
                    <span className="text-expense font-medium">
                      {day.expense > 0 ? `− ${formatIDR(day.expense)}` : "—"}
                    </span>
                    <span
                      className={`font-semibold min-w-[70px] ${
                        day.net >= 0 ? "text-income" : "text-expense"
                      }`}
                    >
                      {formatIDR(day.net, { showSign: true, useMinusSignChar: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === "MONTHLY" ? (
            <div className="divide-y divide-border text-xs tabular-nums max-h-96 overflow-y-auto pr-1">
              {monthlyReport.dailyBreakdown
                .filter((d) => d.income > 0 || d.expense > 0)
                .map((day) => (
                  <div
                    key={day.date}
                    className="py-2.5 flex items-center justify-between hover:bg-surface-muted/30 transition-colors"
                  >
                    <span className="font-medium text-text-primary">
                      {formatDisplayDate(day.date)}
                    </span>
                    <div className="flex items-center gap-4 text-right">
                      <span className="text-income font-medium">
                        {day.income > 0 ? `+ ${formatIDR(day.income)}` : "—"}
                      </span>
                      <span className="text-expense font-medium">
                        {day.expense > 0 ? `− ${formatIDR(day.expense)}` : "—"}
                      </span>
                      <span
                        className={`font-semibold min-w-[70px] ${
                          day.net >= 0 ? "text-income" : "text-expense"
                        }`}
                      >
                        {formatIDR(day.net, { showSign: true, useMinusSignChar: true })}
                      </span>
                    </div>
                  </div>
                ))}
              {monthlyReport.dailyBreakdown.filter((d) => d.income > 0 || d.expense > 0).length === 0 && (
                <div className="py-10 text-center text-xs text-text-tertiary">
                  Belum ada transaksi di bulan ini.
                </div>
              )}
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-text-tertiary">
              Pilih tab Mingguan atau Bulanan untuk melihat pergerakan harian yang mendalam.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
