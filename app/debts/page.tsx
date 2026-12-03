"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { DebtReceivable } from "@/lib/types/finance";
import { calculateDebtSummary } from "@/lib/finance/engine";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";
import { formatDisplayDate, getTodayDateString } from "@/lib/dates/dates";
import { PageHeader } from "@/components/ui/PageHeader";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Plus, X, AlertCircle, CreditCard } from "lucide-react";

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
      setCreateError("Nama pihak terkait wajib diisi");
      return;
    }
    if (amount <= 0) {
      setCreateError("Nominal harus lebih besar dari Rp 0");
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
      setCreateError(err.message || "Gagal membuat catatan");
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
      setPayError("Nominal pembayaran harus lebih besar dari Rp 0");
      return;
    }
    if (amount > selectedItem.outstandingAmount) {
      setPayError(
        `Nominal tidak boleh melebihi sisa kewajiban (${formatIDR(selectedItem.outstandingAmount)})`
      );
      return;
    }
    if (!paymentWalletId) {
      setPayError("Pilih dompet / rekening untuk transaksi pembayaran");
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
      {/* Header (DESIGN Section 1.2 & 21) */}
      <PageHeader
        title="Hutang & Piutang"
        description="Pantau uang yang dipinjamkan ke pihak lain (piutang) dan kewajiban yang harus Anda lunasi (hutang)"
        action={{
          label: "Tambah Catatan",
          icon: Plus,
          onClick: () => {
            setCreateError(null);
            setIsCreateModalOpen(true);
          },
          id: "btn-add-debt-page",
        }}
      />

      {/* Summary Cards: Clean, scannable labels (DESIGN Section 21) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Money owed to me (Piutang) */}
        <div className="p-4 rounded-lg bg-surface border border-border">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary block">
            Piutang (Uang di Pihak Lain)
          </span>
          <div className="text-xl sm:text-2xl font-bold text-income tabular-nums mt-1">
            {formatIDR(summary.totalReceivable)}
          </div>
          <span className="text-xs text-text-tertiary block mt-0.5">
            Hak penagihan Anda
          </span>
        </div>

        {/* Money I owe (Hutang) */}
        <div className="p-4 rounded-lg bg-surface border border-border">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary block">
            Hutang (Kewajiban Saya)
          </span>
          <div className="text-xl sm:text-2xl font-bold text-expense tabular-nums mt-1">
            {formatIDR(summary.totalDebt)}
          </div>
          <span className="text-xs text-text-tertiary block mt-0.5">
            Kewajiban yang harus dilunasi
          </span>
        </div>

        {/* Net position */}
        <div className="p-4 rounded-lg bg-surface border border-border">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary block">
            Posisi Bersih
          </span>
          <div
            className={`text-xl sm:text-2xl font-bold tabular-nums mt-1 ${
              summary.netPosition >= 0 ? "text-income" : "text-expense"
            }`}
          >
            {formatIDR(summary.netPosition, { showSign: true, useMinusSignChar: true })}
          </div>
          <span className="text-xs text-text-tertiary block mt-0.5">
            Piutang dikurangi Hutang
          </span>
        </div>
      </div>

      {/* Segmented Filter */}
      <div className="flex items-center gap-1 p-1 bg-surface-muted border border-border rounded-md w-full sm:w-max">
        <button
          type="button"
          onClick={() => setActiveTab("ALL")}
          className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
            activeTab === "ALL"
              ? "bg-surface text-text-primary font-semibold shadow-sm border border-border/80"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Semua ({debts.filter((d) => !d.isDeleted).length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("RECEIVABLE")}
          className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
            activeTab === "RECEIVABLE"
              ? "bg-surface text-income font-semibold shadow-sm border border-border/80"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Piutang ({debts.filter((d) => !d.isDeleted && d.type === "RECEIVABLE").length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("DEBT")}
          className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
            activeTab === "DEBT"
              ? "bg-surface text-expense font-semibold shadow-sm border border-border/80"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Hutang ({debts.filter((d) => !d.isDeleted && d.type === "DEBT").length})
        </button>
      </div>

      {/* Items Container: Scannable list (DESIGN Section 21) */}
      <div className="bg-surface border border-border rounded-lg p-5">
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="Tidak ada catatan hutang atau piutang"
            description="Catat pinjaman yang Anda berikan kepada teman/keluarga, atau kewajiban pembayaran yang belum Anda lunasi."
            actionLabel="Buat Catatan Pertama"
            onAction={() => setIsCreateModalOpen(true)}
          />
        ) : (
          <div className="divide-y divide-border">
            {filteredItems.map((item) => {
              const isReceivable = item.type === "RECEIVABLE";
              const isPaid = item.status === "PAID";

              return (
                <div
                  key={item.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-muted/30 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-text-primary">
                        {item.personName}
                      </h3>
                      <StatusBadge
                        variant={
                          isPaid
                            ? "income"
                            : item.status === "PARTIAL"
                            ? "warning"
                            : isReceivable
                            ? "income"
                            : "expense"
                        }
                      >
                        {isPaid
                          ? "Lunas"
                          : item.status === "PARTIAL"
                          ? "Cicilan Sebagian"
                          : isReceivable
                          ? "Piutang Aktif"
                          : "Hutang Belum Lunas"}
                      </StatusBadge>
                    </div>

                    <p className="text-xs text-text-secondary">
                      {isReceivable ? "Piutang (Uang di luar)" : "Hutang (Kewajiban Anda)"}
                      {item.description && ` · ${item.description}`}
                    </p>

                    {item.dueDate && (
                      <p className="text-[11px] text-text-tertiary">
                        Jatuh tempo: {formatDisplayDate(item.dueDate)}
                      </p>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <div className="text-left sm:text-right">
                      <span className="text-xs text-text-tertiary block">
                        Sisa:{" "}
                        <span
                          className={`font-bold tabular-nums text-sm sm:text-base ${
                            isPaid
                              ? "text-text-tertiary"
                              : isReceivable
                              ? "text-income"
                              : "text-expense"
                          }`}
                        >
                          {formatIDR(item.outstandingAmount)}
                        </span>
                      </span>
                      <span className="text-[11px] text-text-tertiary tabular-nums block">
                        Total awal: {formatIDR(item.originalAmount)}
                      </span>
                    </div>

                    {!isPaid && (
                      <button
                        type="button"
                        onClick={() => openPaymentModal(item)}
                        className="px-3 py-1.5 text-xs font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm"
                      >
                        {isReceivable ? "Catat Penerimaan" : "Catat Pelunasan"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
          <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-semibold text-text-primary">
                Catat Hutang / Piutang Baru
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

              {/* Segmented type switcher */}
              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">
                  Jenis Catatan
                </label>
                <div className="flex items-center p-1 bg-surface-muted border border-border rounded-md">
                  <button
                    type="button"
                    onClick={() => setItemType("RECEIVABLE")}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-sm text-center transition-all ${
                      itemType === "RECEIVABLE"
                        ? "bg-surface text-income font-semibold shadow-sm border border-border/80"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    Piutang (Uang di Luar)
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemType("DEBT")}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-sm text-center transition-all ${
                      itemType === "DEBT"
                        ? "bg-surface text-expense font-semibold shadow-sm border border-border/80"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    Hutang (Kewajiban Saya)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Nama Pihak Terkait <span className="text-expense">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Budi, Provider Internet..."
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  autoFocus
                />
              </div>

              <MoneyInput
                label="Nominal Total"
                value={amountRaw}
                onChange={(val) => setAmountRaw(val)}
                placeholder="0"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                    Jatuh Tempo (Opsional)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                    Keterangan (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Pinjaman modal..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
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
                  Simpan Catatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {isPaymentModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
          <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-semibold text-text-primary">
                  {selectedItem.type === "RECEIVABLE"
                    ? "Catat Penerimaan Piutang"
                    : "Catat Pelunasan Hutang"}
                </h3>
                <p className="text-xs text-text-secondary">
                  Pihak: {selectedItem.personName} · Sisa: {formatIDR(selectedItem.outstandingAmount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="p-1 rounded-md text-text-tertiary hover:text-text-primary hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              {payError && (
                <div className="flex items-start gap-2 p-2.5 text-xs rounded-md bg-danger-soft border border-danger/20 text-danger">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{payError}</span>
                </div>
              )}

              <MoneyInput
                label="Nominal Pembayaran"
                value={paymentAmountRaw}
                onChange={(val) => setPaymentAmountRaw(val)}
                placeholder="0"
                autoFocus
              />

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Dompet Terkait <span className="text-expense">*</span>
                </label>
                <select
                  value={paymentWalletId}
                  onChange={(e) => setPaymentWalletId(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-text-tertiary mt-1">
                  {selectedItem.type === "RECEIVABLE"
                    ? "Uang yang diterima akan otomatis menambah saldo dompet ini."
                    : "Uang pembayaran akan otomatis mengurangi saldo dompet ini."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                    Tanggal Bayar
                  </label>
                  <input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Cicilan ke-1..."
                    value={paymentNote}
                    onChange={(e) => setPaymentNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm"
                >
                  Simpan Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
