"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { Wallet, Transaction, Transfer } from "@/lib/types/finance";
import { calculateWalletBalance, calculateFinancialSummary, calculateTotalBalance } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { formatDisplayDate, getCurrentMonthAndYear, getMonthDateRange } from "@/lib/dates/dates";
import { PageHeader } from "@/components/ui/PageHeader";
import { MoneyDisplay } from "@/components/ui/MoneyDisplay";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  WalletCards,
  Plus,
  Trash2,
  Edit2,
  X,
  AlertCircle,
  Building2,
  Smartphone,
  Banknote,
  HelpCircle,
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
  const [deleteTarget, setDeleteTarget] = useState<Wallet | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { month, year } = getCurrentMonthAndYear();
  const { start: mStart, end: mEnd } = getMonthDateRange(month, year);

  const formattedDebtPayments = debtPayments.map((p) => {
    const parent = debts.find((d) => d.id === p.itemId);
    return { payment: p, debtType: (parent?.type || "DEBT") as "DEBT" | "RECEIVABLE" };
  });

  const totalBalance = calculateTotalBalance(
    wallets,
    transactions,
    transfers,
    savingsContributions,
    formattedDebtPayments
  );

  const activeWallet = wallets.find((w) => w.id === (selectedWalletId || wallets[0]?.id)) || wallets[0];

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
      setErrorMsg("Nama dompet / akun wajib diisi");
      return;
    }

    const openingBalance = parseIDRInput(openingBalanceRaw);

    try {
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
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan dompet");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await removeWallet(deleteTarget.id);
      if (activeWallet?.id === deleteTarget.id) {
        const remaining = wallets.filter((w) => w.id !== deleteTarget.id);
        setSelectedWalletId(remaining[0]?.id || null);
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  // Transactions specific to active wallet
  const walletTransactions = activeWallet
    ? transactions.filter((t) => !t.isDeleted && t.walletId === activeWallet.id)
    : [];

  const walletMonthTx = walletTransactions.filter(
    (t) => t.transactionDate >= mStart && t.transactionDate <= mEnd
  );
  const walletMonthSummary = calculateFinancialSummary(walletMonthTx);

  const walletTransfers = activeWallet
    ? transfers.filter(
        (tr) =>
          !tr.isDeleted &&
          (tr.sourceWalletId === activeWallet.id || tr.destinationWalletId === activeWallet.id)
      )
    : [];

  // Combine active wallet ledger
  type CombinedItem =
    | { kind: "transaction"; data: Transaction; date: string }
    | { kind: "transfer"; data: Transfer; date: string };

  const activeWalletLedger: CombinedItem[] = [
    ...walletTransactions.map((t) => ({ kind: "transaction" as const, data: t, date: t.transactionDate })),
    ...walletTransfers.map((tr) => ({ kind: "transfer" as const, data: tr, date: tr.transferDate })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const getWalletTypeLabel = (wType: Wallet["type"]) => {
    switch (wType) {
      case "BANK":
        return "Bank";
      case "EWALLET":
        return "E-Wallet";
      case "CASH":
        return "Kas Tunai";
      default:
        return "Lainnya";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (DESIGN Section 1.2 & 17) */}
      <PageHeader
        title="Dompet & Rekening"
        description="Kelola akun bank, dompet digital, dan kas tunai. Saldo di bawah nol didukung penuh."
        action={{
          label: "Tambah Dompet",
          icon: Plus,
          onClick: openCreateModal,
          id: "btn-add-wallet-page",
        }}
      />

      {/* Two-level Wallet Layout: Left Overview, Right Detail (DESIGN Section 17) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Wallets Overview List */}
        <div className="lg:col-span-5 space-y-4">
          {/* Total Balance Card */}
          <div className="p-4 rounded-lg bg-surface border border-border">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary block">
              Total Seluruh Saldo
            </span>
            <MoneyDisplay
              amount={totalBalance}
              type="balance"
              size="title"
              showBelowZeroTag
              className="mt-1"
            />
            <span className="text-xs text-text-tertiary block mt-1">
              Tersebar di {wallets.length} dompet aktif
            </span>
          </div>

          {/* Wallets List */}
          <div className="bg-surface border border-border rounded-lg p-2 divide-y divide-border">
            {wallets.length === 0 ? (
              <EmptyState
                icon={WalletCards}
                title="Belum ada dompet"
                description="Tambahkan dompet pertama Anda seperti BCA, GoPay, atau Kas Tunai."
                actionLabel="Tambah Dompet"
                onAction={openCreateModal}
                className="my-2"
              />
            ) : (
              wallets.map((w) => {
                const balance = calculateWalletBalance(
                  w,
                  transactions,
                  transfers,
                  savingsContributions,
                  formattedDebtPayments
                );
                const isSelected = w.id === activeWallet?.id;
                const isNegative = balance < 0;

                return (
                  <div
                    key={w.id}
                    onClick={() => setSelectedWalletId(w.id)}
                    className={`p-3 rounded-md cursor-pointer transition-colors flex items-center justify-between group ${
                      isSelected
                        ? "bg-accent-soft/70 border border-accent/30"
                        : "hover:bg-surface-muted border border-transparent"
                    }`}
                  >
                    <div>
                      <h4
                        className={`text-xs sm:text-sm font-semibold ${
                          isSelected ? "text-accent" : "text-text-primary"
                        }`}
                      >
                        {w.name}
                      </h4>
                      <p className="text-[11px] text-text-tertiary mt-0.5">
                        {getWalletTypeLabel(w.type)} · Awal: {formatIDR(w.openingBalance)}
                      </p>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <span
                          className={`text-xs sm:text-sm font-semibold tabular-nums block ${
                            isNegative ? "text-expense" : "text-text-primary"
                          }`}
                        >
                          {formatIDR(balance, { useMinusSignChar: true })}
                        </span>
                        {isNegative && (
                          <span className="text-[10px] text-expense font-medium block">
                            Di bawah nol
                          </span>
                        )}
                      </div>

                      {/* Quick Edit/Delete */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(w);
                          }}
                          className="p-1 text-text-tertiary hover:text-text-primary"
                          title="Edit dompet"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(w);
                          }}
                          className="p-1 text-text-tertiary hover:text-danger"
                          title="Hapus dompet"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Wallet Detail (DESIGN Section 17) */}
        <div className="lg:col-span-7 space-y-4">
          {activeWallet ? (
            <div className="bg-surface border border-border rounded-lg p-5 space-y-5">
              {/* Wallet Header & Balance */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-text-primary">
                      {activeWallet.name}
                    </h3>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-sm bg-surface-muted text-text-secondary border border-border">
                      {getWalletTypeLabel(activeWallet.type)}
                    </span>
                  </div>

                  {/* Wallet Balance (Section 17 & 18) */}
                  <div className="mt-2">
                    <span className="text-[11px] uppercase tracking-wider text-text-tertiary block font-medium">
                      Saldo Saat Ini
                    </span>
                    <MoneyDisplay
                      amount={calculateWalletBalance(
                        activeWallet,
                        transactions,
                        transfers,
                        savingsContributions,
                        formattedDebtPayments
                      )}
                      type="balance"
                      size="title"
                      showBelowZeroTag
                      className="mt-0.5"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start">
                  <button
                    type="button"
                    onClick={() => openEditModal(activeWallet)}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(activeWallet)}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-border text-text-secondary hover:text-danger hover:bg-danger-soft flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>

              {/* Month Cash Flow for this Wallet (DESIGN Section 17: September 2026, Income, Expense) */}
              <div className="p-3.5 rounded-md bg-surface-muted/40 border border-border grid grid-cols-2 gap-4 text-xs tabular-nums">
                <div>
                  <span className="text-text-tertiary block text-[10px] uppercase font-medium">
                    Pemasukan Bulan Ini
                  </span>
                  <span className="font-semibold text-income text-sm sm:text-base mt-0.5 block">
                    {formatIDR(walletMonthSummary.income)}
                  </span>
                </div>
                <div>
                  <span className="text-text-tertiary block text-[10px] uppercase font-medium">
                    Pengeluaran Bulan Ini
                  </span>
                  <span className="font-semibold text-expense text-sm sm:text-base mt-0.5 block">
                    {formatIDR(walletMonthSummary.expense)}
                  </span>
                </div>
              </div>

              {/* Transactions Specific to This Wallet */}
              <div className="space-y-3 pt-1">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
                  Riwayat Transaksi Dompet Ini ({activeWalletLedger.length})
                </h4>

                {activeWalletLedger.length === 0 ? (
                  <p className="text-xs text-text-tertiary py-6 text-center">
                    Belum ada transaksi di dompet ini.
                  </p>
                ) : (
                  <div className="divide-y divide-border">
                    {activeWalletLedger.slice(0, 10).map((item) => {
                      if (item.kind === "transaction") {
                        const tx = item.data;
                        const isIncome = tx.type === "INCOME";

                        return (
                          <div
                            key={tx.id}
                            className="py-2.5 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-medium text-text-primary block">
                                {tx.note || (isIncome ? "Pemasukan" : "Pengeluaran")}
                              </span>
                              <span className="text-[11px] text-text-tertiary">
                                {formatDisplayDate(tx.transactionDate)}
                              </span>
                            </div>

                            <span
                              className={`font-semibold tabular-nums ${
                                isIncome ? "text-income" : "text-expense"
                              }`}
                            >
                              {isIncome ? "+ " : "− "}
                              {formatIDR(tx.amount)}
                            </span>
                          </div>
                        );
                      } else {
                        const tr = item.data;
                        const isSource = tr.sourceWalletId === activeWallet.id;

                        return (
                          <div
                            key={tr.id}
                            className="py-2.5 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-medium text-text-primary block">
                                Transfer {isSource ? "Keluar" : "Masuk"}
                              </span>
                              <span className="text-[11px] text-text-tertiary">
                                {formatDisplayDate(tr.transferDate)}
                              </span>
                            </div>

                            <span
                              className={`font-semibold tabular-nums ${
                                isSource ? "text-expense" : "text-income"
                              }`}
                            >
                              {isSource ? "− " : "+ "}
                              {formatIDR(tr.amount)}
                            </span>
                          </div>
                        );
                      }
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-border rounded-lg p-10 text-center text-text-tertiary text-xs">
              Pilih dompet di sebelah kiri untuk melihat rincian.
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Wallet Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
          <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-semibold text-text-primary">
                {editingWallet ? "Edit Dompet" : "Tambah Dompet Baru"}
              </h3>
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
                  Nama Dompet <span className="text-expense">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: BCA, DANA, Kas Dompet..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Jenis Dompet
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as Wallet["type"])}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                >
                  <option value="BANK">Rekening Bank</option>
                  <option value="EWALLET">E-Wallet / Dompet Digital</option>
                  <option value="CASH">Kas Tunai / Cash</option>
                  <option value="OTHER">Lainnya</option>
                </select>
              </div>

              <MoneyInput
                label="Saldo Awal"
                value={openingBalanceRaw}
                onChange={(val) => setOpeningBalanceRaw(val)}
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
                  {editingWallet ? "Simpan Perubahan" : "Tambah Dompet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog (DESIGN.md Section 31) */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title="Hapus dompet?"
        itemTitle={deleteTarget?.name}
        description="Transaksi historis tetap tersimpan, namun dompet ini tidak lagi dapat dipilih untuk transaksi baru."
        confirmLabel="Hapus Dompet"
      />
    </div>
  );
}
