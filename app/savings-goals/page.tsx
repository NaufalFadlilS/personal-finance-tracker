"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { SavingsGoal } from "@/lib/types/finance";
import { calculateSavingsGoalProgress } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { formatDisplayDate, getTodayDateString } from "@/lib/dates/dates";
import { PageHeader } from "@/components/ui/PageHeader";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Target, Plus, X, AlertCircle } from "lucide-react";

export default function SavingsGoalsPage() {
  const {
    savingsGoals,
    savingsContributions,
    wallets,
    addSavingsGoal,
    contributeSavingsGoal,
  } = useFinance();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isContribModalOpen, setIsContribModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null);

  // Create Form
  const [name, setName] = useState("");
  const [targetAmountRaw, setTargetAmountRaw] = useState("");
  const [deadline, setDeadline] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  // Contribution Form
  const [contribAmountRaw, setContribAmountRaw] = useState("");
  const [contribWalletId, setContribWalletId] = useState(wallets[0]?.id || "");
  const [contribDate, setContribDate] = useState(getTodayDateString());
  const [contribNote, setContribNote] = useState("");
  const [contribError, setContribError] = useState<string | null>(null);

  const activeGoals = savingsGoals.filter((g) => !g.isDeleted);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const targetAmount = parseIDRInput(targetAmountRaw);
    if (!name.trim()) {
      setCreateError("Nama target tabungan wajib diisi");
      return;
    }
    if (targetAmount <= 0) {
      setCreateError("Target nominal harus lebih besar dari Rp 0");
      return;
    }

    try {
      await addSavingsGoal({
        name: name.trim(),
        targetAmount,
        deadline: deadline || null,
      });
      setIsCreateModalOpen(false);
      setName("");
      setTargetAmountRaw("");
      setDeadline("");
    } catch (err: any) {
      setCreateError(err.message || "Gagal membuat target");
    }
  };

  const openContribModal = (goal: SavingsGoal) => {
    setSelectedGoal(goal);
    setContribAmountRaw("");
    setContribWalletId(wallets[0]?.id || "");
    setContribDate(getTodayDateString());
    setContribNote("");
    setContribError(null);
    setIsContribModalOpen(true);
  };

  const handleContribSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoal) return;
    setContribError(null);

    const amount = parseIDRInput(contribAmountRaw);
    if (amount <= 0) {
      setContribError("Nominal tabungan harus lebih besar dari Rp 0");
      return;
    }
    if (!contribWalletId) {
      setContribError("Pilih dompet sumber tabungan");
      return;
    }

    try {
      await contributeSavingsGoal(
        selectedGoal.id,
        contribWalletId,
        amount,
        contribDate,
        contribNote.trim() || null
      );
      setIsContribModalOpen(false);
    } catch (err: any) {
      setContribError(err.message || "Gagal mencatat tabungan");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (DESIGN Section 1.2 & 22) */}
      <PageHeader
        title="Target Tabungan"
        description="Alokasikan tabungan terencana tanpa mencemari laporan arus kas pengeluaran rutin"
        action={{
          label: "Tambah Target",
          icon: Plus,
          onClick: () => {
            setCreateError(null);
            setIsCreateModalOpen(true);
          },
          id: "btn-create-goal",
        }}
      />

      {/* Goals Grid (DESIGN Section 22) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeGoals.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              icon={Target}
              title="Belum ada target tabungan"
              description="Tetapkan rencana tabungan untuk kebutuhan masa depan seperti dana darurat, laptop, atau liburan."
              actionLabel="Buat Target Pertama"
              onAction={() => setIsCreateModalOpen(true)}
            />
          </div>
        ) : (
          activeGoals.map((goal) => {
            const progress = calculateSavingsGoalProgress(goal, savingsContributions);
            const goalContribs = savingsContributions.filter(
              (c) => c.goalId === goal.id && !c.isDeleted
            );

            return (
              <div
                key={goal.id}
                className="bg-surface border border-border rounded-lg p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Title & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-text-primary">
                        {goal.name}
                      </h3>
                      {goal.deadline && (
                        <span className="text-[11px] text-text-tertiary block mt-0.5">
                          Target: {formatDisplayDate(goal.deadline)}
                        </span>
                      )}
                    </div>

                    <StatusBadge variant={progress.isAchieved ? "income" : "accent"}>
                      {progress.isAchieved ? "Tercapai" : `${progress.percentage}%`}
                    </StatusBadge>
                  </div>

                  {/* Amounts & Progress Structure (DESIGN Section 22) */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-xs tabular-nums">
                      <span className="text-base font-bold text-text-primary block">
                        {formatIDR(progress.currentAmount)} tersimpan
                      </span>
                      <span className="text-text-tertiary">
                        dari target {formatIDR(goal.targetAmount)}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-1.5 rounded-xs bg-surface-muted overflow-hidden">
                      <div
                        className={`h-full rounded-xs transition-all ${
                          progress.isAchieved ? "bg-income" : "bg-accent"
                        }`}
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Remaining & count */}
                  <div className="pt-2 border-t border-border flex items-center justify-between text-xs tabular-nums text-text-tertiary">
                    <span>Sisa: {formatIDR(progress.remaining)}</span>
                    <span>{goalContribs.length} setoran</span>
                  </div>
                </div>

                {/* Add Contribution button (DESIGN Section 22: [Tambah tabungan]) */}
                {!progress.isAchieved && (
                  <button
                    type="button"
                    onClick={() => openContribModal(goal)}
                    className="w-full py-2 text-xs font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm active:scale-[0.99] flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Tabungan
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Create Goal Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
          <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-semibold text-text-primary">
                Buat Target Tabungan Baru
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-md text-text-tertiary hover:text-text-primary hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              {createError && (
                <div className="flex items-start gap-2 p-2.5 text-xs rounded-md bg-danger-soft border border-danger/20 text-danger">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{createError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Nama Target <span className="text-expense">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Dana Darurat, Beli Laptop..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  autoFocus
                />
              </div>

              <MoneyInput
                label="Target Nominal"
                value={targetAmountRaw}
                onChange={(val) => setTargetAmountRaw(val)}
                placeholder="0"
              />

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Target Tanggal Selesai (Opsional)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm"
                >
                  Buat Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contribution Modal */}
      {isContribModalOpen && selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
          <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-semibold text-text-primary">
                  Tambah Tabungan
                </h3>
                <p className="text-xs text-text-secondary">
                  Target: {selectedGoal.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsContribModalOpen(false)}
                className="p-1 rounded-md text-text-tertiary hover:text-text-primary hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleContribSubmit} className="space-y-4">
              {contribError && (
                <div className="flex items-start gap-2 p-2.5 text-xs rounded-md bg-danger-soft border border-danger/20 text-danger">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{contribError}</span>
                </div>
              )}

              <MoneyInput
                label="Nominal Yang Ditabung"
                value={contribAmountRaw}
                onChange={(val) => setContribAmountRaw(val)}
                placeholder="0"
                autoFocus
              />

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Ambil dari Dompet <span className="text-expense">*</span>
                </label>
                <select
                  value={contribWalletId}
                  onChange={(e) => setContribWalletId(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-text-tertiary mt-1">
                  Saldo dompet ini akan dikurangi sebesar nominal tabungan.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    value={contribDate}
                    onChange={(e) => setContribDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Sisa THR..."
                    value={contribNote}
                    onChange={(e) => setContribNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsContribModalOpen(false)}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm"
                >
                  Simpan Tabungan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
