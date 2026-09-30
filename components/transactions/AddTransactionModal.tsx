"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { getTodayDateString } from "@/lib/dates/dates";
import {
  X,
  TrendingDown,
  TrendingUp,
  ArrowLeftRight,
  Wallet,
  Tag,
  Calendar,
  FileText,
  AlertCircle,
} from "lucide-react";

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddTransactionModal({ isOpen, onClose }: AddTransactionModalProps) {
  const { wallets, categories, addTransaction, addTransfer } = useFinance();

  const [activeTab, setActiveTab] = useState<"EXPENSE" | "INCOME" | "TRANSFER">("EXPENSE");
  const [rawAmount, setRawAmount] = useState<string>("");
  const [walletId, setWalletId] = useState<string>("");
  const [destinationWalletId, setDestinationWalletId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [transactionDate, setTransactionDate] = useState<string>(getTodayDateString());
  const [note, setNote] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default wallet when wallets load
  React.useEffect(() => {
    if (wallets.length > 0) {
      if (!walletId) setWalletId(wallets[0].id);
      if (!destinationWalletId && wallets.length > 1) {
        setDestinationWalletId(wallets[1].id);
      }
    }
  }, [wallets, walletId, destinationWalletId]);

  if (!isOpen) return null;

  const numericAmount = parseIDRInput(rawAmount);

  // Filter categories by type
  const filteredCategories = categories.filter((c) =>
    activeTab === "TRANSFER" ? false : c.type === activeTab
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (numericAmount <= 0) {
      setErrorMsg("Nominal harus lebih besar dari 0");
      return;
    }

    if (!walletId) {
      setErrorMsg("Pilih dompet / wallet terlebih dahulu");
      return;
    }

    if (activeTab === "TRANSFER") {
      if (!destinationWalletId) {
        setErrorMsg("Pilih wallet tujuan");
        return;
      }
      if (walletId === destinationWalletId) {
        setErrorMsg("Wallet asal dan wallet tujuan tidak boleh sama");
        return;
      }

      try {
        setIsSubmitting(true);
        await addTransfer({
          sourceWalletId: walletId,
          destinationWalletId,
          amount: numericAmount,
          transferDate: transactionDate,
          note: note.trim() || null,
        });
        resetAndClose();
      } catch (err: any) {
        setErrorMsg(err.message || "Gagal menyimpan transfer");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      try {
        setIsSubmitting(true);
        await addTransaction({
          walletId,
          categoryId: categoryId || null,
          type: activeTab,
          amount: numericAmount,
          transactionDate,
          note: note.trim() || null,
        });
        resetAndClose();
      } catch (err: any) {
        setErrorMsg(err.message || "Gagal menyimpan transaksi");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const resetAndClose = () => {
    setRawAmount("");
    setNote("");
    setErrorMsg(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Tambah Transaksi
          </h2>
          <button
            onClick={resetAndClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="p-4 pb-0">
          <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800/70 p-1 rounded-xl">
            <button
              type="button"
              id="tab-expense"
              onClick={() => {
                setActiveTab("EXPENSE");
                setCategoryId("");
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "EXPENSE"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              Pengeluaran
            </button>
            <button
              type="button"
              id="tab-income"
              onClick={() => {
                setActiveTab("INCOME");
                setCategoryId("");
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "INCOME"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Pemasukan
            </button>
            <button
              type="button"
              id="tab-transfer"
              onClick={() => setActiveTab("TRANSFER")}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "TRANSFER"
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" />
              Transfer
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 text-xs rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Amount Input with big display */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Nominal
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg text-slate-400">
                Rp
              </span>
              <input
                id="input-transaction-amount"
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={rawAmount ? numericAmount.toLocaleString("id-ID") : ""}
                onChange={(e) => setRawAmount(e.target.value)}
                autoFocus
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 font-bold text-2xl tracking-tight focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            {numericAmount > 0 && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Terbaca: <span className="font-semibold text-sky-600 dark:text-sky-400">{formatIDR(numericAmount)}</span>
              </p>
            )}
          </div>

          {/* Wallets selection */}
          {activeTab === "TRANSFER" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Dari Wallet (Asal)
                </label>
                <select
                  id="select-transfer-source"
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Ke Wallet (Tujuan)
                </label>
                <select
                  id="select-transfer-destination"
                  value={destinationWalletId}
                  onChange={(e) => setDestinationWalletId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Dompet / Akun
              </label>
              <select
                id="select-transaction-wallet"
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Categories selection (Income / Expense) */}
          {activeTab !== "TRANSFER" && (
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Kategori
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-800/30">
                {filteredCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id === categoryId ? "" : cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      categoryId === cat.id
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Tanggal Transaksi
            </label>
            <div className="relative">
              <input
                id="input-transaction-date"
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Catatan (Opsional)
            </label>
            <input
              id="input-transaction-note"
              type="text"
              placeholder="Contoh: Makan siang nasi padang"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Submit button */}
          <div className="pt-2">
            <button
              id="btn-submit-transaction"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 active:scale-98 transition-all disabled:opacity-50"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
