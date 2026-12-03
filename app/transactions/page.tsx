"use client";

import React, { useState, useMemo } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { Transaction, Transfer, Category, Wallet } from "@/lib/types/finance";
import { formatIDR } from "@/lib/formatting/currency";
import { formatDisplayDate } from "@/lib/dates/dates";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal";
import {
  Search,
  Plus,
  ArrowUpDown,
  Trash2,
  Receipt,
  X,
} from "lucide-react";

export default function TransactionsPage() {
  const {
    transactions,
    transfers,
    categories,
    wallets,
    removeTransaction,
    removeTransfer,
  } = useFinance();

  const [filterType, setFilterType] = useState<string>("ALL"); // ALL, INCOME, EXPENSE, TRANSFER
  const [selectedWallet, setSelectedWallet] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "transaction"; data: Transaction; label: string; amount: number }
    | { kind: "transfer"; data: Transfer; label: string; amount: number }
    | null
  >(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const walletMap = useMemo(() => {
    const map = new Map<string, Wallet>();
    for (const w of wallets) map.set(w.id, w);
    return map;
  }, [wallets]);

  // Combine transactions and transfers into unified list
  type CombinedItem =
    | { kind: "transaction"; data: Transaction; date: string }
    | { kind: "transfer"; data: Transfer; date: string };

  const filteredItems = useMemo(() => {
    const list: CombinedItem[] = [];

    // Transactions
    if (filterType !== "TRANSFER") {
      for (const t of transactions) {
        if (t.isDeleted) continue;
        if (filterType !== "ALL" && t.type !== filterType) continue;
        if (selectedWallet !== "ALL" && t.walletId !== selectedWallet) continue;
        if (selectedCategory !== "ALL" && t.categoryId !== selectedCategory) continue;
        if (startDate && t.transactionDate < startDate) continue;
        if (endDate && t.transactionDate > endDate) continue;
        if (
          searchQuery &&
          !t.note?.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !categoryMap.get(t.categoryId || "")?.name.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          continue;
        }

        list.push({ kind: "transaction", data: t, date: t.transactionDate });
      }
    }

    // Transfers
    if (filterType === "ALL" || filterType === "TRANSFER") {
      for (const tr of transfers) {
        if (tr.isDeleted) continue;
        if (
          selectedWallet !== "ALL" &&
          tr.sourceWalletId !== selectedWallet &&
          tr.destinationWalletId !== selectedWallet
        ) {
          continue;
        }
        if (startDate && tr.transferDate < startDate) continue;
        if (endDate && tr.transferDate > endDate) continue;
        if (searchQuery && !tr.note?.toLowerCase().includes(searchQuery.toLowerCase())) {
          continue;
        }

        list.push({ kind: "transfer", data: tr, date: tr.transferDate });
      }
    }

    return list.sort((a, b) => {
      const cmp = a.date.localeCompare(b.date);
      return sortOrder === "desc" ? -cmp : cmp;
    });
  }, [
    transactions,
    transfers,
    filterType,
    selectedWallet,
    selectedCategory,
    startDate,
    endDate,
    searchQuery,
    sortOrder,
    categoryMap,
  ]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      if (deleteTarget.kind === "transaction") {
        await removeTransaction(deleteTarget.data.id);
      } else {
        await removeTransfer(deleteTarget.data.id);
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters =
    filterType !== "ALL" ||
    selectedWallet !== "ALL" ||
    selectedCategory !== "ALL" ||
    Boolean(searchQuery) ||
    Boolean(startDate) ||
    Boolean(endDate);

  const resetFilters = () => {
    setFilterType("ALL");
    setSelectedWallet("ALL");
    setSelectedCategory("ALL");
    setSearchQuery("");
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="space-y-6">
      {/* Header (DESIGN Section 1.2: One primary action) */}
      <PageHeader
        title="Riwayat Transaksi"
        description={`Menampilkan ${filteredItems.length} transaksi di buku kas`}
        action={{
          label: "Tambah Transaksi",
          icon: Plus,
          onClick: () => setIsAddModalOpen(true),
          id: "btn-add-transaction-page",
        }}
      />

      {/* Filter and Search Bar (Dense, Functional, Utilitarian) */}
      <div className="bg-surface border border-border rounded-lg p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search by note */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Cari catatan / keterangan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            />
          </div>

          {/* Type filter */}
          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="ALL">Semua Jenis</option>
              <option value="EXPENSE">Pengeluaran</option>
              <option value="INCOME">Pemasukan</option>
              <option value="TRANSFER">Transfer Antar-Dompet</option>
            </select>
          </div>

          {/* Wallet filter */}
          <div>
            <select
              value={selectedWallet}
              onChange={(e) => setSelectedWallet(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="ALL">Semua Dompet</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              disabled={filterType === "TRANSFER"}
              className="w-full px-3 py-2 text-xs rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none disabled:opacity-50"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type === "INCOME" ? "Pemasukan" : "Pengeluaran"})
                </option>
              ))}
            </select>
          </div>

          {/* Sorting */}
          <div>
            <button
              type="button"
              onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
              className="w-full flex items-center justify-between px-3 py-2 text-xs rounded-md border border-border bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-muted"
            >
              <span className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5" />
                {sortOrder === "desc" ? "Terbaru Duluan" : "Terlama Duluan"}
              </span>
            </button>
          </div>
        </div>

        {/* Date range picker & active filter reset */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border text-xs">
          <span className="text-text-tertiary font-medium">Rentang Tanggal:</span>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1 rounded-md border border-border bg-surface text-text-primary text-xs focus:border-accent focus:outline-none"
            />
            <span className="text-text-tertiary">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1 rounded-md border border-border bg-surface text-text-primary text-xs focus:border-accent focus:outline-none"
            />
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-accent text-xs font-medium hover:underline ml-auto flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Transactions Ledger Container (DESIGN Section 12 & 47) */}
      <div className="bg-surface border border-border rounded-lg p-5">
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={hasActiveFilters ? "Tidak ada transaksi yang cocok" : "Belum ada transaksi"}
            description={
              hasActiveFilters
                ? "Tidak ada transaksi yang sesuai dengan filter yang Anda tentukan. Coba atur ulang filter pencarian Anda."
                : "Buku kas Anda masih kosong. Mulai catat pengeluaran atau pemasukan pertama Anda sekarang."
            }
            actionLabel={hasActiveFilters ? "Reset Filter" : "Catat Transaksi Pertama"}
            onAction={hasActiveFilters ? resetFilters : () => setIsAddModalOpen(true)}
          />
        ) : (
          <>
            {/* Desktop Table: Section 12 (Date, Description, Category, Wallet, Amount, Action) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-border text-text-tertiary uppercase tracking-wider text-[10px]">
                    <th className="pb-2 font-medium">Tanggal</th>
                    <th className="pb-2 font-medium">Keterangan</th>
                    <th className="pb-2 font-medium">Kategori</th>
                    <th className="pb-2 font-medium">Dompet</th>
                    <th className="pb-2 font-medium text-right">Nominal</th>
                    <th className="pb-2 font-medium text-right w-16">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredItems.map((item) => {
                    if (item.kind === "transaction") {
                      const tx = item.data;
                      const isIncome = tx.type === "INCOME";
                      const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
                      const wallet = walletMap.get(tx.walletId);
                      const desc = tx.note || (isIncome ? "Pemasukan" : "Pengeluaran");

                      return (
                        <tr key={tx.id} className="hover:bg-surface-muted/40 transition-colors group">
                          <td className="py-3 text-text-secondary whitespace-nowrap">
                            {formatDisplayDate(tx.transactionDate)}
                          </td>
                          <td className="py-3 font-medium text-text-primary">
                            {desc}
                          </td>
                          <td className="py-3 text-text-secondary">
                            {cat?.name || "—"}
                          </td>
                          <td className="py-3 text-text-secondary">
                            {wallet?.name || "—"}
                          </td>
                          <td
                            className={`py-3 text-right font-semibold whitespace-nowrap ${
                              isIncome ? "text-income" : "text-expense"
                            }`}
                          >
                            {isIncome ? "+ " : "− "}
                            {formatIDR(tx.amount)}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  kind: "transaction",
                                  data: tx,
                                  label: desc,
                                  amount: tx.amount,
                                })
                              }
                              title="Hapus transaksi"
                              className="p-1 rounded-sm text-text-tertiary hover:text-danger hover:bg-danger-soft transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    } else {
                      const tr = item.data;
                      const sourceWallet = walletMap.get(tr.sourceWalletId);
                      const destWallet = walletMap.get(tr.destinationWalletId);
                      const desc = `Transfer ${sourceWallet?.name || "Asal"} → ${destWallet?.name || "Tujuan"}`;

                      return (
                        <tr key={tr.id} className="hover:bg-surface-muted/40 transition-colors group">
                          <td className="py-3 text-text-secondary whitespace-nowrap">
                            {formatDisplayDate(tr.transferDate)}
                          </td>
                          <td className="py-3 font-medium text-text-primary">
                            {desc} {tr.note ? `(${tr.note})` : ""}
                          </td>
                          <td className="py-3 text-text-secondary">Transfer</td>
                          <td className="py-3 text-text-secondary whitespace-nowrap">
                            {sourceWallet?.name} → {destWallet?.name}
                          </td>
                          <td className="py-3 text-right font-semibold text-text-primary whitespace-nowrap">
                            {formatIDR(tr.amount)}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  kind: "transfer",
                                  data: tr,
                                  label: desc,
                                  amount: tr.amount,
                                })
                              }
                              title="Hapus transfer"
                              className="p-1 rounded-sm text-text-tertiary hover:text-danger hover:bg-danger-soft transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    }
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Rows: Section 12 (Two lines, min 44px touch target) */}
            <div className="sm:hidden divide-y divide-border">
              {filteredItems.map((item) => {
                if (item.kind === "transaction") {
                  const tx = item.data;
                  const isIncome = tx.type === "INCOME";
                  const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
                  const wallet = walletMap.get(tx.walletId);
                  const desc = tx.note || (isIncome ? "Pemasukan" : "Pengeluaran");

                  return (
                    <div
                      key={tx.id}
                      className="py-3 min-h-[44px] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-semibold text-text-primary truncate">
                          {desc}
                        </h4>
                        <p className="text-[11px] text-text-tertiary mt-0.5 truncate">
                          {cat?.name || (isIncome ? "Pemasukan" : "Pengeluaran")} · {wallet?.name || "Dompet"}
                        </p>
                      </div>

                      <div className="text-right flex items-center gap-2">
                        <div>
                          <span
                            className={`text-xs font-semibold tabular-nums block ${
                              isIncome ? "text-income" : "text-expense"
                            }`}
                          >
                            {isIncome ? "+ " : "− "}
                            {formatIDR(tx.amount)}
                          </span>
                          <span className="text-[10px] text-text-tertiary tabular-nums block mt-0.5">
                            {formatDisplayDate(tx.transactionDate)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "transaction",
                              data: tx,
                              label: desc,
                              amount: tx.amount,
                            })
                          }
                          className="p-2 rounded-sm text-text-tertiary hover:text-danger hover:bg-danger-soft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                } else {
                  const tr = item.data;
                  const sourceWallet = walletMap.get(tr.sourceWalletId);
                  const destWallet = walletMap.get(tr.destinationWalletId);
                  const desc = `Transfer ${sourceWallet?.name || "Asal"} → ${destWallet?.name || "Tujuan"}`;

                  return (
                    <div
                      key={tr.id}
                      className="py-3 min-h-[44px] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-semibold text-text-primary truncate">
                          {desc} {tr.note ? `· ${tr.note}` : ""}
                        </h4>
                        <p className="text-[11px] text-text-tertiary mt-0.5 truncate">
                          {sourceWallet?.name} → {destWallet?.name}
                        </p>
                      </div>

                      <div className="text-right flex items-center gap-2">
                        <div>
                          <span className="text-xs font-semibold text-text-primary tabular-nums block">
                            {formatIDR(tr.amount)}
                          </span>
                          <span className="text-[10px] text-text-tertiary tabular-nums block mt-0.5">
                            {formatDisplayDate(tr.transferDate)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "transfer",
                              data: tr,
                              label: desc,
                              amount: tr.amount,
                            })
                          }
                          className="p-2 rounded-sm text-text-tertiary hover:text-danger hover:bg-danger-soft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                }
              })}
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Dialog (DESIGN.md Section 31) */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title="Hapus transaksi?"
        itemTitle={deleteTarget?.label}
        itemSubtitle={deleteTarget ? formatIDR(deleteTarget.amount) : undefined}
        description="Tindakan ini akan menghapus transaksi dari buku kas dan menyesuaikan saldo dompet terkait."
        confirmLabel="Hapus Transaksi"
      />

      {/* In-page modal trigger */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
