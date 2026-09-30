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
import {
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  Scale,
  ArrowLeftRight,
  PieChart,
} from "lucide-react";

export default function ReportsPage() {
  const { transactions, categories, transfers } = useFinance();

  const [activeTab, setActiveTab] = useState<"DAILY" | "WEEKLY" | "MONTHLY" | "CUSTOM">("DAILY");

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Laporan Keuangan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Analisis arus kas harian, mingguan (Senin–Minggu), bulanan, dan rentang khusus.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-full sm:w-max">
        {(["DAILY", "WEEKLY", "MONTHLY", "CUSTOM"] as const).map((tab) => {
          const labels: Record<string, string> = {
            DAILY: "Harian",
            WEEKLY: "Mingguan (Sen-Min)",
            MONTHLY: "Bulanan",
            CUSTOM: "Rentang Kustom",
          };
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === tab
                  ? "bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {labels[tab]}
            </button>
          );
        })}
      </div>

      {/* Controls & Period Selector */}
      <div className="glass-card rounded-2xl p-4 shadow-sm flex flex-wrap items-center gap-4 text-xs font-medium">
        {activeTab === "DAILY" && (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-500" />
            <span className="text-slate-500">Pilih Tanggal:</span>
            <input
              type="date"
              value={dailyDate}
              onChange={(e) => setDailyDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
            />
          </div>
        )}

        {activeTab === "WEEKLY" && (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-500" />
            <span className="text-slate-500">Pilih Tanggal Acuan:</span>
            <input
              type="date"
              value={weeklyDate}
              onChange={(e) => setWeeklyDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
            />
            <span className="text-slate-400 ml-2">
              Periode: <strong className="text-slate-800 dark:text-slate-200">{weeklyReport.startDate}</strong> s/d{" "}
              <strong className="text-slate-800 dark:text-slate-200">{weeklyReport.endDate}</strong>
            </span>
          </div>
        )}

        {activeTab === "MONTHLY" && (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-500" />
            <span className="text-slate-500">Pilih Bulan & Tahun:</span>
            <select
              value={monthlyMonth}
              onChange={(e) => setMonthlyMonth(parseInt(e.target.value, 10))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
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
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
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
            <Calendar className="w-4 h-4 text-sky-500" />
            <span className="text-slate-500">Dari:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
            />
            <span className="text-slate-500">s/d:</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Summary Cards */}
      {(() => {
        let inc = 0;
        let exp = 0;
        let net = 0;
        let trTotal = 0;

        if (activeTab === "DAILY") {
          inc = dailyReport.income;
          exp = dailyReport.expense;
          net = dailyReport.netCashFlow;
          trTotal = dailyReport.transfersTotal || 0;
        } else if (activeTab === "WEEKLY") {
          inc = weeklyReport.income;
          exp = weeklyReport.expense;
          net = weeklyReport.netCashFlow;
        } else if (activeTab === "MONTHLY") {
          inc = monthlyReport.income;
          exp = monthlyReport.expense;
          net = monthlyReport.netCashFlow;
        } else if (activeTab === "CUSTOM") {
          inc = customReport.summary.income;
          exp = customReport.summary.expense;
          net = customReport.summary.netCashFlow;
          trTotal = customReport.transfersTotal;
        }

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase">Pemasukan</span>
              <div className="text-2xl font-extrabold text-emerald-600 mt-2">
                {formatIDR(inc)}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase">Pengeluaran</span>
              <div className="text-2xl font-extrabold text-rose-600 mt-2">
                {formatIDR(exp)}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase">Arus Kas Bersih</span>
              <div
                className={`text-2xl font-extrabold mt-2 ${
                  net >= 0 ? "text-sky-600 dark:text-sky-400" : "text-rose-600"
                }`}
              >
                {formatIDR(net, { showSign: true })}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-5 shadow-sm">
              <span className="text-xs font-semibold text-slate-500 uppercase">Perpindahan Transfer</span>
              <div className="text-2xl font-extrabold text-slate-800 dark:text-slate-200 mt-2">
                {formatIDR(trTotal)}
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">Tidak memengaruhi net cash</span>
            </div>
          </div>
        );
      })()}

      {/* Breakdowns and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown (Expense) */}
        <div className="glass-card rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Pengeluaran Berdasarkan Kategori
            </h3>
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
                <div className="text-center py-8 text-xs text-slate-400">
                  Tidak ada pengeluaran pada periode ini.
                </div>
              );
            }

            return (
              <div className="space-y-3">
                {list.map((item) => (
                  <div key={item.categoryId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.categoryName}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {formatIDR(item.amount)} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-rose-500"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>

        {/* Daily Breakdown for Weekly or Monthly */}
        <div className="glass-card rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Rincian Per Hari
            </h3>
          </div>

          {activeTab === "WEEKLY" ? (
            <div className="space-y-2">
              {weeklyReport.dailyBreakdown.map((day) => (
                <div
                  key={day.date}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {day.dayName}, {formatDisplayDate(day.date)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-emerald-600 font-medium">+{formatIDR(day.income)}</span>
                    <span className="text-rose-600 font-medium">-{formatIDR(day.expense)}</span>
                    <span className={`font-bold ${day.net >= 0 ? "text-sky-600" : "text-rose-600"}`}>
                      {formatIDR(day.net, { showSign: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === "MONTHLY" ? (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {monthlyReport.dailyBreakdown
                .filter((d) => d.income > 0 || d.expense > 0)
                .map((day) => (
                  <div
                    key={day.date}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {formatDisplayDate(day.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-emerald-600 font-medium">+{formatIDR(day.income)}</span>
                      <span className="text-rose-600 font-medium">-{formatIDR(day.expense)}</span>
                      <span className={`font-bold ${day.net >= 0 ? "text-sky-600" : "text-rose-600"}`}>
                        {formatIDR(day.net, { showSign: true })}
                      </span>
                    </div>
                  </div>
                ))}
              {monthlyReport.dailyBreakdown.filter((d) => d.income > 0 || d.expense > 0).length === 0 && (
                <div className="text-center py-8 text-xs text-slate-400">
                  Belum ada transaksi di bulan ini.
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-400">
              Pilih tab Mingguan atau Bulanan untuk melihat perincian harian.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
