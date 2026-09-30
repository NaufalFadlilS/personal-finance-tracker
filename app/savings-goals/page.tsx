"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { SavingsGoal } from "@/lib/types/finance";
import { calculateSavingsGoalProgress } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { formatDisplayDate, getTodayDateString } from "@/lib/dates/dates";
import {
  Target,
  Plus,
  CheckCircle2,
  Calendar,
  Wallet as WalletIcon,
  X,
  TrendingUp,
} from "lucide-react";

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

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const targetAmount = parseIDRInput(targetAmountRaw);
    if (!name.trim()) {
      setCreateError("Nama target tabungan wajib diisi");
      return;
    }
    if (targetAmount <= 0) {
      setCreateError("Target nominal harus lebih besar dari 0");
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
      setContribError("Nominal tabungan harus lebih besar dari 0");
      return;
    }
    if (!contribWalletId) {
      setContribError("Pilih wallet sumber tabungan");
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
      setContribError(err.message || "Gagal menambah tabungan");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Target Tabungan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Alokasikan dana khusus untuk rencana masa depan tanpa merusak laporan arus kas pengeluaran.
          </p>
        </div>

        <button
          onClick={() => {
            setCreateError(null);
            setIsCreateModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Buat Target Baru</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {savingsGoals.filter((g) => !g.isDeleted).length === 0 ? (
          <div className="col-span-full text-center py-16 glass-card rounded-2xl text-slate-400">
            <Target className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-2 stroke-[1.5]" />
            <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
              Belum ada target tabungan
            </p>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Buat target untuk beli laptop, liburan, dana darurat, atau investasi.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-500 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Buat Target Pertama
            </button>
          </div>
        ) : (
          savingsGoals
            .filter((g) => !g.isDeleted)
            .map((goal) => {
              const progress = calculateSavingsGoalProgress(goal, savingsContributions);
              const goalContribs = savingsContributions.filter(
                (c) => c.goalId === goal.id && !c.isDeleted
              );

              return (
                <div
                  key={goal.id}
                  className="glass-card rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        {goal.name}
                      </h3>
                      {goal.deadline && (
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3.5 h-3.5" /> Target: {formatDisplayDate(goal.deadline)}
                        </span>
                      )}
                    </div>

                    {progress.isAchieved ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> Tercapai
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                        {progress.percentage}%
                      </span>
                    )}
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          progress.isAchieved
                            ? "bg-emerald-500"
                            : "bg-gradient-to-r from-sky-500 to-indigo-500"
                        }`}
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-800 dark:text-slate-200">
                        {formatIDR(progress.currentAmount)}
                      </span>
                      <span className="text-slate-400">
                        dari {formatIDR(goal.targetAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      Sisa: <strong className="text-slate-700 dark:text-slate-300">{formatIDR(progress.remaining)}</strong>
                    </span>
                    <span className="text-slate-400">
                      {goalContribs.length} kali menabung
                    </span>
                  </div>

                  {!progress.isAchieved && (
                    <button
                      onClick={() => openContribModal(goal)}
                      className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs hover:bg-slate-800 dark:hover:bg-slate-200 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Nabung ke Target Ini
                    </button>
                  )}
                </div>
              );
            })
        )}
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Buat Target Tabungan Baru
              </h2>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              {createError && (
                <div className="p-3 text-xs rounded-xl bg-rose-50 text-rose-600">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nama Target
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Beli Laptop Baru, Liburan ke Bali"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Target Nominal (IDR)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={targetAmountRaw ? parseIDRInput(targetAmountRaw).toLocaleString("id-ID") : ""}
                  onChange={(e) => setTargetAmountRaw(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Tenggat Waktu / Deadline (Opsional)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-sm shadow-md hover:from-sky-500 hover:to-indigo-500 active:scale-98 transition-all"
                >
                  Simpan Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contribution Modal */}
      {isContribModalOpen && selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Nabung ke: {selectedGoal.name}
              </h2>
              <button
                onClick={() => setIsContribModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleContribSubmit} className="p-6 space-y-4">
              {contribError && (
                <div className="p-3 text-xs rounded-xl bg-rose-50 text-rose-600">
                  {contribError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nominal Tabungan (IDR)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={contribAmountRaw ? parseIDRInput(contribAmountRaw).toLocaleString("id-ID") : ""}
                  onChange={(e) => setContribAmountRaw(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Sumber Dompet / Rekening
                </label>
                <select
                  value={contribWalletId}
                  onChange={(e) => setContribWalletId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Saldo wallet ini akan dialokasikan ke target tabungan.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Tanggal Alokasi
                </label>
                <input
                  type="date"
                  value={contribDate}
                  onChange={(e) => setContribDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Sisihan gaji bulan September"
                  value={contribNote}
                  onChange={(e) => setContribNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-sm shadow-md hover:from-sky-500 hover:to-indigo-500 active:scale-98 transition-all"
                >
                  Konfirmasi Tabungan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
