"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { DebtReceivable } from "@/lib/types/finance";
import { calculateDebtSummary } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { formatDisplayDate, getTodayDateString } from "@/lib/dates/dates";
import {
  CreditCard,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  X,
  AlertCircle,
} from "lucide-react";

export default function DebtsPage() {
  const {
    debts,
    debtPayments,
    wallets,
    addDebtReceivable,
    payDebtReceivable,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<"ALL" | "RECEIVABLE" | "DEBT">("ALL");

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<DebtReceivable | null>(null);

  // Create Form state
  const [itemType, setItemType] = useState<"DEBT" | "RECEIVABLE">("RECEIVABLE");
  const [personName, setPersonName] = useState("");
  const [description, setDescription] = useState("");
  const [amountRaw, setAmountRaw] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  // Payment Form state
  const [paymentAmountRaw, setPaymentAmountRaw] = useState("");
  const [paymentWalletId, setPaymentWalletId] = useState(wallets[0]?.id || "");
  const [paymentDate, setPaymentDate] = useState(getTodayDateString());
  const [paymentNote, setPaymentNote] = useState("");
  const [payError, setPayError] = useState<string | null>(null);

  const summary = calculateDebtSummary(debts, debtPayments);

  const filteredItems = debts.filter((d) => {
    if (d.isDeleted) return false;
    if (activeTab === "ALL") return true;
    return d.type === activeTab;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const amount = parseIDRInput(amountRaw);
    if (!personName.trim()) {
      setCreateError("Nama pihak wajib diisi");
      return;
    }
    if (amount <= 0) {
      setCreateError("Nominal harus lebih besar dari 0");
      return;
    }

    try {
      await addDebtReceivable({
        type: itemType,
        personName: personName.trim(),
        description: description.trim() || null,
        originalAmount: amount,
        dueDate: dueDate || null,
      });
      setIsCreateModalOpen(false);
      setPersonName("");
      setDescription("");
      setAmountRaw("");
      setDueDate("");
    } catch (err: any) {
      setCreateError(err.message || "Gagal membuat item");
    }
  };

  const openPaymentModal = (item: DebtReceivable) => {
    setSelectedItem(item);
    setPaymentAmountRaw(item.outstandingAmount.toString());
    setPaymentWalletId(wallets[0]?.id || "");
    setPaymentDate(getTodayDateString());
    setPaymentNote("");
    setPayError(null);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setPayError(null);

    const amount = parseIDRInput(paymentAmountRaw);
    if (amount <= 0) {
      setPayError("Nominal pembayaran harus lebih besar dari 0");
      return;
    }
    if (amount > selectedItem.outstandingAmount) {
      setPayError(`Nominal tidak boleh melebihi sisa (${formatIDR(selectedItem.outstandingAmount)})`);
      return;
    }
    if (!paymentWalletId) {
      setPayError("Pilih wallet untuk transaksi pembayaran");
      return;
    }

    try {
      await payDebtReceivable(
        selectedItem.id,
        paymentWalletId,
        amount,
        paymentDate,
        paymentNote.trim() || null
      );
      setIsPaymentModalOpen(false);
    } catch (err: any) {
      setPayError(err.message || "Gagal mencatat pembayaran");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Hutang & Piutang
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pantau pinjaman yang Anda berikan (piutang) dan kewajiban yang harus Anda bayar (hutang).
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
          <span>Tambah Hutang / Piutang</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-semibold uppercase">
            <ArrowDownLeft className="w-4 h-4" />
            <span>Total Piutang (Hak Anda)</span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">
            {formatIDR(summary.totalReceivable)}
          </div>
          <span className="text-[11px] text-slate-400">Uang yang dipinjamkan ke pihak lain</span>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-400 font-semibold uppercase">
            <ArrowUpRight className="w-4 h-4" />
            <span>Total Hutang (Kewajiban)</span>
          </div>
          <div className="text-2xl font-extrabold text-rose-600 mt-2">
            {formatIDR(summary.totalDebt)}
          </div>
          <span className="text-[11px] text-slate-400">Kewajiban yang harus Anda lunasi</span>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">Posisi Bersih</span>
          <div
            className={`text-2xl font-extrabold mt-2 ${
              summary.netPosition >= 0 ? "text-sky-600 dark:text-sky-400" : "text-rose-600"
            }`}
          >
            {formatIDR(summary.netPosition, { showSign: true })}
          </div>
          <span className="text-[11px] text-slate-400">Piutang dikurangi Hutang</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-full sm:w-max">
        <button
          onClick={() => setActiveTab("ALL")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === "ALL"
              ? "bg-white dark:bg-slate-900 text-sky-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Semua
        </button>
        <button
          onClick={() => setActiveTab("RECEIVABLE")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === "RECEIVABLE"
              ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Piutang (Hak)
        </button>
        <button
          onClick={() => setActiveTab("DEBT")}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === "DEBT"
              ? "bg-white dark:bg-slate-900 text-rose-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Hutang (Kewajiban)
        </button>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.length === 0 ? (
          <div className="col-span-full text-center py-12 glass-card rounded-2xl text-slate-400">
            <CreditCard className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-2 stroke-[1.5]" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Tidak ada catatan hutang atau piutang.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isReceivable = item.type === "RECEIVABLE";
            const isPaid = item.status === "PAID";

            return (
              <div
                key={item.id}
                className="glass-card rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`p-2 rounded-xl ${
                        isReceivable
                          ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-600"
                          : "bg-rose-50 dark:bg-rose-950 text-rose-600"
                      }`}
                    >
                      {isReceivable ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                        {item.personName}
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        {isReceivable ? "Piutang (Pihak lain berhutang)" : "Hutang (Anda berhutang)"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isPaid
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : item.status === "PARTIAL"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        : "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {item.description && (
                  <p className="text-xs text-slate-500 italic">{item.description}</p>
                )}

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nominal Awal:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {formatIDR(item.originalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Sisa Belum Lunas:</span>
                    <span
                      className={`font-bold text-sm ${
                        item.outstandingAmount > 0
                          ? isReceivable
                            ? "text-emerald-600"
                            : "text-rose-600"
                          : "text-slate-400"
                      }`}
                    >
                      {formatIDR(item.outstandingAmount)}
                    </span>
                  </div>
                  {item.dueDate && (
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-400">Jatuh Tempo:</span>
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        {formatDisplayDate(item.dueDate)}
                      </span>
                    </div>
                  )}
                </div>

                {!isPaid && (
                  <div className="pt-2">
                    <button
                      onClick={() => openPaymentModal(item)}
                      className="w-full py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs hover:bg-slate-800 dark:hover:bg-slate-200 transition-all"
                    >
                      Catat Pembayaran
                    </button>
                  </div>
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
                Tambah Catatan Hutang / Piutang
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
                  Jenis Catatan
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setItemType("RECEIVABLE")}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                      itemType === "RECEIVABLE"
                        ? "bg-emerald-500 text-white border-emerald-500"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Piutang (Orang pinjam ke saya)
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemType("DEBT")}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                      itemType === "DEBT"
                        ? "bg-rose-500 text-white border-rose-500"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Hutang (Saya pinjam ke orang)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nama Pihak / Teman / Bank
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Budi Santoso, Bank BCA"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nominal Pokok (IDR)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={amountRaw ? parseIDRInput(amountRaw).toLocaleString("id-ID") : ""}
                  onChange={(e) => setAmountRaw(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Tanggal Jatuh Tempo (Opsional)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Keterangan / Catatan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pinjaman untuk beli tiket konser"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-sm shadow-md hover:from-sky-500 hover:to-indigo-500 active:scale-98 transition-all"
                >
                  Simpan Catatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPaymentModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Catat Pembayaran: {selectedItem.personName}
              </h2>
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-4">
              {payError && (
                <div className="p-3 text-xs rounded-xl bg-rose-50 text-rose-600">
                  {payError}
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
                Sisa Tagihan:{" "}
                <strong className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {formatIDR(selectedItem.outstandingAmount)}
                </strong>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nominal Dibayar (IDR)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={paymentAmountRaw ? parseIDRInput(paymentAmountRaw).toLocaleString("id-ID") : ""}
                  onChange={(e) => setPaymentAmountRaw(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  {selectedItem.type === "RECEIVABLE"
                    ? "Masuk ke Dompet Mana?"
                    : "Dibayar dari Dompet Mana?"}
                </label>
                <select
                  value={paymentWalletId}
                  onChange={(e) => setPaymentWalletId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Tanggal Pembayaran
                </label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Catatan Pembayaran (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Cicilan pertama via transfer BCA"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-sm shadow-md hover:from-sky-500 hover:to-indigo-500 active:scale-98 transition-all"
                >
                  Konfirmasi Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
