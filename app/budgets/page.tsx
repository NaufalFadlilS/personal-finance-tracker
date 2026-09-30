"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { Budget, Category } from "@/lib/types/finance";
import { calculateBudgetUsage } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { getCurrentMonthAndYear, INDONESIAN_MONTHS } from "@/lib/dates/dates";
import {
  Layers,
  Plus,
  AlertTriangle,
  CheckCircle,
  Trash2,
  X,
  PieChart,
} from "lucide-react";

export default function BudgetsPage() {
  const { budgets, transactions, categories, addBudget, removeBudget } = useFinance();

  const current = getCurrentMonthAndYear();
  const [selectedMonth, setSelectedMonth] = useState<number>(current.month);
  const [selectedYear, setSelectedYear] = useState<number>(current.year);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [amountRaw, setAmountRaw] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const expenseCategories = categories.filter((c) => c.type === "EXPENSE" && !c.isDeleted);
  const categoryMap = new Map<string, Category>();
  for (const c of categories) categoryMap.set(c.id, c);

  // Filter budgets for selected month and year
  const activeBudgets = budgets.filter(
    (b) => !b.isDeleted && b.month === selectedMonth && b.year === selectedYear
  );

  const totalBudgeted = activeBudgets.reduce((acc, b) => acc + b.amount, 0);
  const totalSpent = activeBudgets.reduce((acc, b) => {
    const u = calculateBudgetUsage(b, transactions);
    return acc + u.spent;
  }, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const amount = parseIDRInput(amountRaw);
    if (!categoryId) {
      setErrorMsg("Pilih kategori untuk budget");
      return;
    }
    if (amount <= 0) {
      setErrorMsg("Nominal budget harus lebih besar dari 0");
      return;
    }

    try {
      await addBudget({
        categoryId,
        month: selectedMonth,
        year: selectedYear,
        amount,
      });
      setIsModalOpen(false);
      setAmountRaw("");
      setCategoryId("");
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan budget");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Budget Bulanan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tetapkan batas pengeluaran per kategori untuk mengontrol pengeluaran Anda.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Atur Budget Baru</span>
        </button>
      </div>

      {/* Month & Year Filter Bar */}
      <div className="glass-card rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-sky-500" />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Periode Budget:
          </span>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
          >
            {INDONESIAN_MONTHS.map((m, idx) => (
              <option key={idx} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
          >
            {[2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Aggregate overview */}
        <div className="flex items-center gap-6 text-xs">
          <div>
            <span className="text-slate-400 block">Total Budget:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              {formatIDR(totalBudgeted)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Total Terpakai:</span>
            <span
              className={`font-bold text-sm ${
                totalSpent > totalBudgeted ? "text-rose-600" : "text-slate-800 dark:text-slate-200"
              }`}
            >
              {formatIDR(totalSpent)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Sisa Anggaran:</span>
            <span
              className={`font-bold text-sm ${
                totalBudgeted - totalSpent < 0 ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              {formatIDR(totalBudgeted - totalSpent)}
            </span>
          </div>
        </div>
      </div>

      {/* Budget Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeBudgets.length === 0 ? (
          <div className="col-span-full text-center py-16 glass-card rounded-2xl text-slate-400">
            <Layers className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-2 stroke-[1.5]" />
            <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
              Belum ada budget untuk periode {INDONESIAN_MONTHS[selectedMonth - 1]} {selectedYear}
            </p>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Atur batas anggaran belanja untuk kategori makanan, transportasi, dll.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-500 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Buat Budget Pertama
            </button>
          </div>
        ) : (
          activeBudgets.map((b) => {
            const cat = categoryMap.get(b.categoryId);
            const usage = calculateBudgetUsage(b, transactions);

            return (
              <div
                key={b.id}
                className="glass-card rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      {cat?.name || "Kategori"}
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Batas: {formatIDR(b.amount)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {usage.isOverBudget && (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="w-3 h-3" /> Over
                      </span>
                    )}
                    <button
                      onClick={() => {
                        if (confirm(`Hapus budget kategori "${cat?.name}"?`)) {
                          removeBudget(b.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Hapus Budget"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        usage.isOverBudget
                          ? "bg-rose-500"
                          : usage.percentage > 85
                          ? "bg-amber-500"
                          : "bg-gradient-to-r from-sky-500 to-indigo-500"
                      }`}
                      style={{ width: `${Math.min(100, usage.percentage)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {usage.percentage}% Terpakai
                    </span>
                    <span>
                      Terpakai:{" "}
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatIDR(usage.spent)}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Remaining Amount */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Sisa Anggaran:</span>
                  <span
                    className={`font-bold ${
                      usage.remaining < 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {formatIDR(usage.remaining)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Budget Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Atur Budget Kategori
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 text-xs rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 text-rose-600">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Pilih Kategori Pengeluaran
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  autoFocus
                >
                  <option value="">-- Pilih Kategori --</option>
                  {expenseCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nominal Batas Budget (IDR)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Contoh: 1.000.000"
                  value={amountRaw ? parseIDRInput(amountRaw).toLocaleString("id-ID") : ""}
                  onChange={(e) => setAmountRaw(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 font-bold"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs text-slate-500">
                Budget ini berlaku untuk periode:{" "}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {INDONESIAN_MONTHS[selectedMonth - 1]} {selectedYear}
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-sm shadow-md hover:from-sky-500 hover:to-indigo-500 active:scale-98 transition-all"
                >
                  Simpan Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
