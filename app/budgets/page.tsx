"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { Budget, Category } from "@/lib/types/finance";
import { calculateBudgetUsage } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { getCurrentMonthAndYear, INDONESIAN_MONTHS } from "@/lib/dates/dates";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Plus, Trash2, X, AlertCircle, Layers } from "lucide-react";

export default function BudgetsPage() {
  const { budgets, transactions, categories, addBudget, removeBudget } = useFinance();

  const current = getCurrentMonthAndYear();
  const [selectedMonth, setSelectedMonth] = useState<number>(current.month);
  const [selectedYear, setSelectedYear] = useState<number>(current.year);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [amountRaw, setAmountRaw] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
  const totalRemaining = totalBudgeted - totalSpent;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const amount = parseIDRInput(amountRaw);
    if (!categoryId) {
      setErrorMsg("Pilih kategori pengeluaran terlebih dahulu");
      return;
    }
    if (amount <= 0) {
      setErrorMsg("Batas nominal budget harus lebih besar dari Rp 0");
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

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await removeBudget(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (DESIGN Section 1.2 & 19) */}
      <PageHeader
        title="Batas Anggaran (Budget)"
        description="Pantau progres batas pengeluaran per kategori agar tidak melebihi rencana"
        action={{
          label: "Buat Budget",
          icon: Plus,
          onClick: () => {
            setErrorMsg(null);
            setIsModalOpen(true);
          },
          id: "btn-create-budget",
        }}
      />

      {/* Month & Year Filter Bar + Aggregate Summary Strip */}
      <div className="bg-surface border border-border rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
            Periode:
          </span>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
            className="px-2.5 py-1 text-xs font-medium rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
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
            className="px-2.5 py-1 text-xs font-medium rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
          >
            {[2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Aggregate numbers (Scannable, dense) */}
        <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums">
          <div>
            <span className="text-text-tertiary block text-[10px] uppercase font-medium">
              Total Budget
            </span>
            <span className="font-semibold text-text-primary text-sm sm:text-base">
              {formatIDR(totalBudgeted)}
            </span>
          </div>
          <div>
            <span className="text-text-tertiary block text-[10px] uppercase font-medium">
              Total Terpakai
            </span>
            <span className="font-semibold text-text-primary text-sm sm:text-base">
              {formatIDR(totalSpent)}
            </span>
          </div>
          <div>
            <span className="text-text-tertiary block text-[10px] uppercase font-medium">
              Sisa Anggaran
            </span>
            <span
              className={`font-semibold text-sm sm:text-base ${
                totalRemaining < 0 ? "text-expense" : "text-income"
              }`}
            >
              {formatIDR(totalRemaining, { useMinusSignChar: true })}
            </span>
          </div>
        </div>
      </div>

      {/* Budget Overview: List / Table as Default (DESIGN Section 20) */}
      <div className="bg-surface border border-border rounded-lg p-5">
        {activeBudgets.length === 0 ? (
          <EmptyState
            icon={Layers}
            title={`Belum ada budget untuk ${INDONESIAN_MONTHS[selectedMonth - 1]} ${selectedYear}`}
            description="Tetapkan batas pengeluaran untuk kategori seperti Makanan, Transportasi, atau Belanja untuk mengontrol pengeluaran Anda."
            actionLabel="Buat Budget Sekarang"
            onAction={() => setIsModalOpen(true)}
          />
        ) : (
          <div className="divide-y divide-border">
            {/* Table Header (Desktop) */}
            <div className="hidden sm:grid grid-cols-12 gap-4 pb-2 text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
              <div className="col-span-3">Kategori</div>
              <div className="col-span-4">Progres & Penggunaan</div>
              <div className="col-span-2 text-right">Terpakai / Total</div>
              <div className="col-span-2 text-right">Sisa</div>
              <div className="col-span-1 text-right">Aksi</div>
            </div>

            {activeBudgets.map((b) => {
              const cat = categoryMap.get(b.categoryId);
              const usage = calculateBudgetUsage(b, transactions);

              // Status according to DESIGN Section 19:
              // 0-69% normal, 70-89% attention, 90-100% warning, >100% exceeded
              let barColor = "bg-accent";
              let statusBadge = (
                <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-xs bg-surface-muted text-text-secondary border border-border">
                  Normal
                </span>
              );

              if (usage.isOverBudget) {
                barColor = "bg-expense";
                statusBadge = (
                  <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-xs bg-expense-soft text-expense border border-expense/20">
                    Melebihi
                  </span>
                );
              } else if (usage.percentage >= 90) {
                barColor = "bg-warning";
                statusBadge = (
                  <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-xs bg-warning-soft text-warning border border-warning/20">
                    Waspada
                  </span>
                );
              } else if (usage.percentage >= 70) {
                barColor = "bg-warning/80";
                statusBadge = (
                  <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-xs bg-warning-soft text-warning border border-warning/20">
                    Perhatian
                  </span>
                );
              }

              return (
                <div
                  key={b.id}
                  className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center hover:bg-surface-muted/30 transition-colors"
                >
                  {/* Category Name & Status Badge */}
                  <div className="sm:col-span-3 flex items-center justify-between sm:justify-start gap-2">
                    <span className="font-semibold text-xs sm:text-sm text-text-primary">
                      {cat?.name || "Kategori"}
                    </span>
                    {statusBadge}
                  </div>

                  {/* Progress Bar & Percentage */}
                  <div className="sm:col-span-4 space-y-1">
                    <div className="w-full h-1.5 rounded-xs bg-surface-muted overflow-hidden">
                      <div
                        className={`h-full rounded-xs transition-all ${barColor}`}
                        style={{ width: `${Math.min(100, usage.percentage)}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-text-tertiary tabular-nums block">
                      {usage.percentage}% terpakai
                    </span>
                  </div>

                  {/* Spent / Total */}
                  <div className="sm:col-span-2 text-left sm:text-right text-xs tabular-nums">
                    <span className="text-text-tertiary sm:hidden">Terpakai: </span>
                    <span className="font-semibold text-text-primary">
                      {formatIDR(usage.spent)}
                    </span>
                    <span className="text-text-tertiary block sm:inline sm:ml-1 text-[11px]">
                      / {formatIDR(b.amount)}
                    </span>
                  </div>

                  {/* Remaining */}
                  <div className="sm:col-span-2 text-left sm:text-right text-xs tabular-nums">
                    <span className="text-text-tertiary sm:hidden">Sisa: </span>
                    <span
                      className={`font-semibold ${
                        usage.remaining < 0 ? "text-expense" : "text-income"
                      }`}
                    >
                      {formatIDR(usage.remaining, { useMinusSignChar: true })}
                    </span>
                  </div>

                  {/* Action */}
                  <div className="sm:col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          id: b.id,
                          name: cat?.name || "Budget",
                        })
                      }
                      title="Hapus budget"
                      className="p-1 rounded-sm text-text-tertiary hover:text-danger hover:bg-danger-soft transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Budget Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
          <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-semibold text-text-primary">
                  Buat Budget Baru
                </h3>
                <p className="text-xs text-text-secondary">
                  Periode {INDONESIAN_MONTHS[selectedMonth - 1]} {selectedYear}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-text-tertiary hover:text-text-primary hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="flex items-start gap-2 p-2.5 text-xs rounded-md bg-danger-soft border border-danger/20 text-danger">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Kategori Pengeluaran <span className="text-expense">*</span>
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  autoFocus
                >
                  <option value="">Pilih kategori...</option>
                  {expenseCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <MoneyInput
                label="Batas Anggaran (Maksimal)"
                value={amountRaw}
                onChange={(val) => setAmountRaw(val)}
                placeholder="0"
              />

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm"
                >
                  Tetapkan Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title="Hapus budget?"
        itemTitle={deleteTarget?.name}
        description="Batas anggaran untuk kategori ini akan dihapus dari periode terpilih."
        confirmLabel="Hapus Budget"
      />
    </div>
  );
}
