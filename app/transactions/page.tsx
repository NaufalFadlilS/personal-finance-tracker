"use client";

import React, { useState, useMemo } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { Transaction, Transfer, Category, Wallet } from "@/lib/types/finance";
import { formatIDR } from "@/lib/formatting/currency";
import { formatDisplayDate } from "@/lib/dates/dates";
import {
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  Wallet as WalletIcon,
  Tag,
  Plus,
  ArrowUpDown,
} from "lucide-react";
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal";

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

  const handleDelete = async (item: CombinedItem) => {
    if (!confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) return;
    if (item.kind === "transaction") {
      await removeTransaction(item.data.id);
    } else {
      await removeTransfer(item.data.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Riwayat Transaksi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Total {filteredItems.length} transaksi ditemukan.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Tambah Transaksi</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card rounded-2xl p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search by note */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari catatan / keterangan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* Type filter */}
          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="ALL">Semua Tipe</option>
              <option value="EXPENSE">Pengeluaran</option>
              <option value="INCOME">Pemasukan</option>
              <option value="TRANSFER">Transfer Antar-Wallet</option>
            </select>
          </div>

          {/* Wallet filter */}
          <div>
            <select
              value={selectedWallet}
              onChange={(e) => setSelectedWallet(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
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
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-50"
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
              onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
              className="w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <span className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5" />
                {sortOrder === "desc" ? "Terbaru Duluan" : "Terlama Duluan"}
              </span>
            </button>
          </div>
        </div>

        {/* Date range picker */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-slate-400 font-medium">Rentang Tanggal:</span>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:outline-none"
            />
            <span className="text-slate-400">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:outline-none"
            />
          </div>
          {(startDate || endDate || searchQuery || filterType !== "ALL" || selectedWallet !== "ALL" || selectedCategory !== "ALL") && (
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setSearchQuery("");
                setFilterType("ALL");
                setSelectedWallet("ALL");
                setSelectedCategory("ALL");
              }}
              className="text-sky-600 dark:text-sky-400 font-medium hover:underline ml-auto"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Transactions List */}
      <div className="glass-card rounded-2xl p-5 shadow-sm space-y-2.5">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
              Tidak ada transaksi ditemukan
            </p>
            <p className="text-xs mt-1">Coba sesuaikan filter atau kata kunci pencarian Anda.</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            if (item.kind === "transaction") {
              const tx = item.data;
              const isIncome = tx.type === "INCOME";
              const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
              const wallet = walletMap.get(tx.walletId);

              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isIncome
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
                          : "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {isIncome ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {tx.note || cat?.name || (isIncome ? "Pemasukan" : "Pengeluaran")}
                      </h4>
                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {wallet?.name || "Dompet"}
                        </span>
                        <span>•</span>
                        <span>{formatDisplayDate(tx.transactionDate)}</span>
                        {cat && tx.note && (
                          <>
                            <span>•</span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-200/60 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px]">
                              {cat.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span
                        className={`font-bold text-sm sm:text-base ${
                          isIncome
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatIDR(tx.amount)}
                      </span>
                      <span className="block text-[10px] text-slate-400 uppercase font-medium">
                        {isIncome ? "Pemasukan" : "Pengeluaran"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(item)}
                      title="Hapus transaksi"
                      className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            } else {
              const tr = item.data;
              const sourceWallet = walletMap.get(tr.sourceWalletId);
              const destWallet = walletMap.get(tr.destinationWalletId);

              return (
                <div
                  key={tr.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                      <ArrowLeftRight className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        Transfer Antar-Wallet
                      </h4>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {sourceWallet?.name} → {destWallet?.name}
                        </span>
                        <span>•</span>
                        <span>{formatDisplayDate(tr.transferDate)}</span>
                        {tr.note && (
                          <>
                            <span>•</span>
                            <span>{tr.note}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="font-bold text-sm sm:text-base text-sky-600 dark:text-sky-400">
                        {formatIDR(tr.amount)}
                      </span>
                      <span className="block text-[10px] text-slate-400 uppercase font-medium">
                        Transfer
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(item)}
                      title="Hapus transfer"
                      className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            }
          })
        )}
      </div>

      <AddTransactionModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </div>
  );
}
