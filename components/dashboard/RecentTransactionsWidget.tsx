"use client";

import React from "react";
import Link from "next/link";
import { Transaction, Transfer, Category, Wallet } from "@/lib/types/finance";
import { formatIDR } from "@/lib/formatting/currency";
import { formatDisplayDate } from "@/lib/dates/dates";
import {
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  ArrowUpRight,
  Plus,
  Receipt,
} from "lucide-react";

interface RecentTransactionsWidgetProps {
  transactions: Transaction[];
  transfers: Transfer[];
  categories: Category[];
  wallets: Wallet[];
  onOpenAddModal: () => void;
}

export function RecentTransactionsWidget({
  transactions,
  transfers,
  categories,
  wallets,
  onOpenAddModal,
}: RecentTransactionsWidgetProps) {
  const categoryMap = new Map<string, Category>();
  for (const c of categories) categoryMap.set(c.id, c);

  const walletMap = new Map<string, Wallet>();
  for (const w of wallets) walletMap.set(w.id, w);

  // Combine and sort recent transactions & transfers
  type CombinedItem =
    | { kind: "transaction"; data: Transaction; date: string }
    | { kind: "transfer"; data: Transfer; date: string };

  const combined: CombinedItem[] = [
    ...transactions.map((t) => ({ kind: "transaction" as const, data: t, date: t.transactionDate })),
    ...transfers.map((tr) => ({ kind: "transfer" as const, data: tr, date: tr.transferDate })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <Receipt className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Transaksi Terbaru
          </h3>
        </div>
        <Link
          href="/transactions"
          className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-700 flex items-center gap-0.5"
        >
          Lihat Riwayat <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-2.5">
        {combined.length === 0 ? (
          <div className="text-center py-8">
            <Receipt className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-2 stroke-[1.5]" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Belum ada transaksi
            </p>
            <p className="text-xs text-slate-400 mt-0.5 mb-3">
              Mulai catat pemasukan, pengeluaran, atau transfer pertama Anda.
            </p>
            <button
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-500 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Transaksi
            </button>
          </div>
        ) : (
          combined.slice(0, 6).map((item) => {
            if (item.kind === "transaction") {
              const tx = item.data;
              const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
              const wallet = walletMap.get(tx.walletId);
              const isIncome = tx.type === "INCOME";

              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-xl ${
                        isIncome
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
                          : "bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {isIncome ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                        {tx.note || cat?.name || (isIncome ? "Pemasukan" : "Pengeluaran")}
                      </h4>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span>{wallet?.name || "Dompet"}</span>
                        <span>•</span>
                        <span>{formatDisplayDate(tx.transactionDate)}</span>
                        {cat && tx.note && (
                          <>
                            <span>•</span>
                            <span className="font-medium text-slate-500">{cat.name}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`font-bold text-sm ${
                        isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatIDR(tx.amount)}
                    </span>
                    <span className="block text-[10px] text-slate-400 uppercase font-medium">
                      {isIncome ? "Pemasukan" : "Pengeluaran"}
                    </span>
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
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                      <ArrowLeftRight className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                        Transfer: {sourceWallet?.name || "Asal"} → {destWallet?.name || "Tujuan"}
                      </h4>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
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

                  <div className="text-right">
                    <span className="font-bold text-sm text-sky-600 dark:text-sky-400">
                      {formatIDR(tr.amount)}
                    </span>
                    <span className="block text-[10px] text-slate-400 uppercase font-medium">
                      Transfer
                    </span>
                  </div>
                </div>
              );
            }
          })
        )}
      </div>
    </div>
  );
}
