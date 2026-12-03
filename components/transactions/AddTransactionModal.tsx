"use client";

import React, { useState, useEffect } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { getTodayDateString } from "@/lib/dates/dates";
import { TransactionTypeSwitch } from "../ui/TransactionTypeSwitch";
import { MoneyInput } from "../ui/MoneyInput";
import { X, AlertCircle, ArrowDown } from "lucide-react";

export interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: "EXPENSE" | "INCOME" | "TRANSFER";
}

export function AddTransactionModal({
  isOpen,
  onClose,
  defaultType = "EXPENSE",
}: AddTransactionModalProps) {
  const { wallets, categories, addTransaction, addTransfer } = useFinance();

  const [activeTab, setActiveTab] = useState<"EXPENSE" | "INCOME" | "TRANSFER">(
    defaultType
  );
  const [rawAmount, setRawAmount] = useState<string>("");
  const [walletId, setWalletId] = useState<string>("");
  const [destinationWalletId, setDestinationWalletId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [transactionDate, setTransactionDate] = useState<string>(getTodayDateString());
  const [note, setNote] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync default type when opened
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultType);
      setErrorMsg(null);
    }
  }, [isOpen, defaultType]);

  // Set default wallet when wallets load
  useEffect(() => {
    if (wallets.length > 0) {
      if (!walletId || !wallets.some((w) => w.id === walletId)) {
        setWalletId(wallets[0].id);
      }
      if (
        (!destinationWalletId || !wallets.some((w) => w.id === destinationWalletId)) &&
        wallets.length > 1
      ) {
        setDestinationWalletId(wallets[1].id);
      }
    }
  }, [wallets, walletId, destinationWalletId]);

  if (!isOpen) return null;

  const numericAmount = parseIDRInput(rawAmount);

  // Filter categories by selected type
  const filteredCategories = categories.filter((c) =>
    activeTab === "TRANSFER" ? false : c.type === activeTab && !c.isDeleted
  );

  const resetAndClose = () => {
    setRawAmount("");
    setNote("");
    setErrorMsg(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (numericAmount <= 0) {
      setErrorMsg("Nominal harus lebih besar dari Rp 0");
      return;
    }

    if (!walletId) {
      setErrorMsg("Pilih dompet / akun terlebih dahulu");
      return;
    }

    if (activeTab === "TRANSFER") {
      if (!destinationWalletId) {
        setErrorMsg("Pilih dompet tujuan transfer");
        return;
      }
      if (walletId === destinationWalletId) {
        setErrorMsg("Dompet asal dan tujuan tidak boleh sama");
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
        setErrorMsg(err.message || "Gagal mencatat transfer");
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

  // Submit button label according to DESIGN.md Section 34
  let submitLabel = "Catat Pengeluaran";
  if (activeTab === "INCOME") {
    submitLabel = "Catat Pemasukan";
  } else if (activeTab === "TRANSFER") {
    submitLabel = "Simpan Transfer";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 animate-fade-in">
      <div className="bg-surface border border-border w-full max-w-lg rounded-xl shadow-lg flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              {activeTab === "TRANSFER"
                ? "Pindah Saldo (Transfer Antar-Dompet)"
                : "Catat Transaksi Baru"}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Tercatat seketika di buku kas lokal Anda
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1 rounded-md text-text-tertiary hover:text-text-primary hover:bg-surface-muted"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Type Switcher (DESIGN.md Section 14) */}
        <div className="px-5 pt-4">
          <TransactionTypeSwitch
            value={activeTab}
            onChange={(t) => {
              setActiveTab(t);
              setCategoryId("");
              setErrorMsg(null);
            }}
          />
        </div>

        {/* Form Body (DESIGN.md Section 13: Order = Type -> Amount -> Wallet -> Category -> Date -> Note -> Save) */}
        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="flex items-start gap-2 p-2.5 text-xs rounded-md bg-danger-soft border border-danger/20 text-danger">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Amount: MoneyInput (DESIGN.md Section 15) */}
          <MoneyInput
            value={rawAmount}
            onChange={(val) => setRawAmount(val)}
            autoFocus
            label="Nominal Transaksi"
            placeholder="0"
          />

          {/* Transfer visual flow (DESIGN.md Section 16) */}
          {activeTab === "TRANSFER" ? (
            <div className="space-y-3 p-3.5 rounded-lg bg-surface-muted/60 border border-border">
              <div>
                <label
                  htmlFor="select-transfer-source"
                  className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1"
                >
                  Dompet Asal (Sumber Dana)
                </label>
                <select
                  id="select-transfer-source"
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-border bg-surface text-text-primary text-xs sm:text-sm focus:border-accent focus:outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Arrow Indicator */}
              <div className="flex justify-center text-text-tertiary">
                <ArrowDown className="w-4 h-4" />
              </div>

              <div>
                <label
                  htmlFor="select-transfer-destination"
                  className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1"
                >
                  Dompet Tujuan (Penerima Dana)
                </label>
                <select
                  id="select-transfer-destination"
                  value={destinationWalletId}
                  onChange={(e) => setDestinationWalletId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-border bg-surface text-text-primary text-xs sm:text-sm focus:border-accent focus:outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Helper text according to DESIGN Section 16 */}
              <p className="text-[11px] text-text-tertiary pt-1 italic">
                Transfer antar-wallet tidak memengaruhi total pengeluaran.
              </p>
            </div>
          ) : (
            /* Regular Income / Expense: Wallet + Category */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="select-wallet"
                  className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1"
                >
                  Dompet / Akun <span className="text-expense">*</span>
                </label>
                <select
                  id="select-wallet"
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-border bg-surface text-text-primary text-xs sm:text-sm focus:border-accent focus:outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="select-category"
                  className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1"
                >
                  Kategori
                </label>
                <select
                  id="select-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-border bg-surface text-text-primary text-xs sm:text-sm focus:border-accent focus:outline-none"
                >
                  <option value="">Tanpa Kategori</option>
                  {filteredCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Date & Note (DESIGN.md Section 13) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="input-transaction-date"
                className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1"
              >
                Tanggal
              </label>
              <input
                id="input-transaction-date"
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-border bg-surface text-text-primary text-xs sm:text-sm focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="input-transaction-note"
                className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1"
              >
                Catatan (Opsional)
              </label>
              <input
                id="input-transaction-note"
                type="text"
                placeholder="Contoh: Makan siang, Kopi..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-border bg-surface text-text-primary text-xs sm:text-sm focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          {/* Actions: Save button with contextual label (DESIGN.md Section 34) */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border mt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-border bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-muted"
            >
              Batal
            </button>
            <button
              type="submit"
              id="btn-submit-transaction"
              disabled={isSubmitting}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md text-white shadow-sm transition-all ${
                activeTab === "INCOME"
                  ? "bg-income hover:opacity-95"
                  : activeTab === "EXPENSE"
                  ? "bg-expense hover:opacity-95"
                  : "bg-accent hover:opacity-95"
              } disabled:opacity-50`}
            >
              {isSubmitting ? "Menyimpan..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
