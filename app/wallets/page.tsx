"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { Wallet } from "@/lib/types/finance";
import { calculateWalletBalance } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { formatDisplayDate } from "@/lib/dates/dates";
import {
  WalletCards,
  Building2,
  Smartphone,
  Banknote,
  Plus,
  Trash2,
  Edit2,
  AlertCircle,
  X,
  CheckCircle,
} from "lucide-react";

export default function WalletsPage() {
  const {
    wallets,
    transactions,
    transfers,
    savingsContributions,
    debtPayments,
    debts,
    addWallet,
    editWallet,
    removeWallet,
  } = useFinance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [type, setType] = useState<Wallet["type"]>("BANK");
  const [openingBalanceRaw, setOpeningBalanceRaw] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedWalletId, setSelectedWalletId] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingWallet(null);
    setName("");
    setType("BANK");
    setOpeningBalanceRaw("");
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (w: Wallet) => {
    setEditingWallet(w);
    setName(w.name);
    setType(w.type);
    setOpeningBalanceRaw(w.openingBalance.toString());
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Nama wallet wajib diisi");
      return;
    }

    const openingBalance = parseIDRInput(openingBalanceRaw);

    if (editingWallet) {
      await editWallet(editingWallet.id, {
        name: name.trim(),
        type,
        openingBalance,
      });
    } else {
      await addWallet({
        name: name.trim(),
        type,
        openingBalance,
        isActive: true,
      });
    }

    setIsModalOpen(false);
  };

  const getWalletIcon = (wType: Wallet["type"]) => {
    switch (wType) {
      case "BANK":
        return <Building2 className="w-5 h-5 text-sky-500" />;
      case "EWALLET":
        return <Smartphone className="w-5 h-5 text-emerald-500" />;
      case "CASH":
        return <Banknote className="w-5 h-5 text-amber-500" />;
      default:
        return <WalletCards className="w-5 h-5 text-indigo-500" />;
    }
  };

  const formattedDebtPayments = debtPayments.map((p) => {
    const parent = debts.find((d) => d.id === p.itemId);
    return { payment: p, debtType: (parent?.type || "DEBT") as "DEBT" | "RECEIVABLE" };
  });

  const activeWallet = wallets.find((w) => w.id === (selectedWalletId || wallets[0]?.id));

  // Transactions specific to active wallet
  const walletTransactions = activeWallet
    ? transactions.filter((t) => !t.isDeleted && t.walletId === activeWallet.id)
    : [];
  const walletTransfers = activeWallet
    ? transfers.filter(
        (tr) =>
          !tr.isDeleted &&
          (tr.sourceWalletId === activeWallet.id || tr.destinationWalletId === activeWallet.id)
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Manajemen Dompet & Rekening
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelola kas tunai, rekening bank, dan dompet digital Anda. Saldo negatif didukung penuh.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Tambah Dompet</span>
        </button>
      </div>

      {/* Wallets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {wallets.map((w) => {
          const balance = calculateWalletBalance(
            w,
            transactions,
            transfers,
            savingsContributions,
            formattedDebtPayments
          );
          const isSelected = w.id === activeWallet?.id;

          return (
            <div
              key={w.id}
              onClick={() => setSelectedWalletId(w.id)}
              className={`glass-card rounded-2xl p-5 cursor-pointer transition-all relative overflow-hidden ${
                isSelected
                  ? "ring-2 ring-sky-500 shadow-md"
                  : "hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {getWalletIcon(w.type)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                      {w.name}
                    </h3>
                    <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {w.type}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(w);
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title="Edit Dompet"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Hapus dompet "${w.name}"? Transaksi historis tetap tersimpan.`)) {
                        removeWallet(w.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                    title="Hapus Dompet"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-end justify-between">
                <div>
                  <span className="text-[11px] text-slate-400">Saldo Saat Ini</span>
                  <div
                    className={`text-xl font-extrabold ${
                      balance < 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {formatIDR(balance)}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Saldo Awal</span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {formatIDR(w.openingBalance)}
                  </span>
                </div>
              </div>

              {balance < 0 && (
                <div className="mt-2 text-[11px] text-rose-600 dark:text-rose-400 font-medium bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-lg">
                  Saldo negatif (Overdraft/Kredit)
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Wallet Detail & Transaction History */}
      {activeWallet && (
        <div className="glass-card rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Riwayat Transaksi: {activeWallet.name}
            </h3>
            <span className="text-xs text-slate-400">
              {walletTransactions.length + walletTransfers.length} aktivitas
            </span>
          </div>

          <div className="space-y-2">
            {walletTransactions.length === 0 && walletTransfers.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                Belum ada transaksi pada dompet ini.
              </div>
            ) : (
              [
                ...walletTransactions.map((t) => ({ kind: "tx" as const, data: t, date: t.transactionDate })),
                ...walletTransfers.map((tr) => ({ kind: "tr" as const, data: tr, date: tr.transferDate })),
              ]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((item, idx) => {
                  if (item.kind === "tx") {
                    const t = item.data;
                    const isIncome = t.type === "INCOME";
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {t.note || (isIncome ? "Pemasukan" : "Pengeluaran")}
                          </span>
                          <span className="block text-[11px] text-slate-400">
                            {formatDisplayDate(t.transactionDate)}
                          </span>
                        </div>
                        <span
                          className={`font-bold ${
                            isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatIDR(t.amount)}
                        </span>
                      </div>
                    );
                  } else {
                    const tr = item.data;
                    const isOut = tr.sourceWalletId === activeWallet.id;
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {isOut ? "Transfer Keluar" : "Transfer Masuk"}
                          </span>
                          <span className="block text-[11px] text-slate-400">
                            {formatDisplayDate(tr.transferDate)}
                          </span>
                        </div>
                        <span
                          className={`font-bold ${
                            isOut ? "text-rose-500" : "text-emerald-500"
                          }`}
                        >
                          {isOut ? "-" : "+"}
                          {formatIDR(tr.amount)}
                        </span>
                      </div>
                    );
                  }
                })
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Wallet Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {editingWallet ? "Edit Dompet" : "Tambah Dompet Baru"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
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
                  Nama Dompet / Rekening
                </label>
                <input
                  type="text"
                  placeholder="Contoh: BCA Tabungan, Dompet Saku, DANA"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Tipe Dompet
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="BANK">Bank Account (BCA, Mandiri, BNI, dll)</option>
                  <option value="EWALLET">E-Wallet (GoPay, OVO, DANA, ShopeePay)</option>
                  <option value="CASH">Uang Tunai / Cash Fisik</option>
                  <option value="OTHER">Lainnya / Investasi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Saldo Awal (Opening Balance)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={openingBalanceRaw ? parseIDRInput(openingBalanceRaw).toLocaleString("id-ID") : ""}
                  onChange={(e) => setOpeningBalanceRaw(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Saldo awal tidak akan dihitung sebagai pemasukan periode berjalan.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-sm shadow-md hover:from-sky-500 hover:to-indigo-500 active:scale-98 transition-all"
                >
                  {editingWallet ? "Simpan Perubahan" : "Buat Dompet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
