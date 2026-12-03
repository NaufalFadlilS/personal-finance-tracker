"use client";

import React from "react";
import Link from "next/link";
import { Transaction, Transfer, Category, Wallet } from "@/lib/types/finance";
import { formatIDR } from "@/lib/formatting/currency";
import { formatDisplayDate } from "@/lib/dates/dates";
import { ArrowUpRight, Plus } from "lucide-react";

export interface RecentTransactionsWidgetProps {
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
    ...transactions
      .filter((t) => !t.isDeleted)
      .map((t) => ({ kind: "transaction" as const, data: t, date: t.transactionDate })),
    ...transfers
      .filter((tr) => !tr.isDeleted)
      .map((tr) => ({ kind: "transfer" as const, data: tr, date: tr.transferDate })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const items = combined.slice(0, 6);

  return (
    <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Transaksi Terbaru
          </h3>
          <p className="text-xs text-text-tertiary">
            Arus pencatatan terakhir di buku kas
          </p>
        </div>
        <Link
          href="/transactions"
          className="text-xs font-medium text-accent hover:underline flex items-center gap-0.5"
        >
          Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="py-10 text-center space-y-2">
          <p className="text-xs sm:text-sm font-medium text-text-primary">
            Belum ada transaksi
          </p>
          <p className="text-xs text-text-secondary">
            Pemasukan dan pengeluaran Anda akan tampil di sini.
          </p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm mt-1"
          >
            <Plus className="w-3.5 h-3.5" /> Catat Transaksi Pertama
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table: Section 12 (Date, Description, Category, Wallet, Amount) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-border text-text-tertiary uppercase tracking-wider text-[10px]">
                  <th className="pb-2 font-medium">Tanggal</th>
                  <th className="pb-2 font-medium">Keterangan</th>
                  <th className="pb-2 font-medium">Kategori</th>
                  <th className="pb-2 font-medium">Dompet</th>
                  <th className="pb-2 font-medium text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => {
                  if (item.kind === "transaction") {
                    const tx = item.data;
                    const isIncome = tx.type === "INCOME";
                    const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
                    const wallet = walletMap.get(tx.walletId);

                    return (
                      <tr key={tx.id} className="hover:bg-surface-muted/40 transition-colors">
                        <td className="py-2.5 text-text-secondary whitespace-nowrap">
                          {formatDisplayDate(tx.transactionDate)}
                        </td>
                        <td className="py-2.5 font-medium text-text-primary">
                          {tx.note || (isIncome ? "Pemasukan" : "Pengeluaran")}
                        </td>
                        <td className="py-2.5 text-text-secondary">
                          {cat?.name || "—"}
                        </td>
                        <td className="py-2.5 text-text-secondary">
                          {wallet?.name || "—"}
                        </td>
                        <td
                          className={`py-2.5 text-right font-semibold whitespace-nowrap ${
                            isIncome ? "text-income" : "text-expense"
                          }`}
                        >
                          {isIncome ? "+ " : "− "}
                          {formatIDR(tx.amount)}
                        </td>
                      </tr>
                    );
                  } else {
                    const tr = item.data;
                    const sourceWallet = walletMap.get(tr.sourceWalletId);
                    const destWallet = walletMap.get(tr.destinationWalletId);

                    return (
                      <tr key={tr.id} className="hover:bg-surface-muted/40 transition-colors">
                        <td className="py-2.5 text-text-secondary whitespace-nowrap">
                          {formatDisplayDate(tr.transferDate)}
                        </td>
                        <td className="py-2.5 font-medium text-text-primary">
                          Transfer {tr.note ? `· ${tr.note}` : ""}
                        </td>
                        <td className="py-2.5 text-text-secondary">
                          Transfer
                        </td>
                        <td className="py-2.5 text-text-secondary whitespace-nowrap">
                          {sourceWallet?.name} → {destWallet?.name}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-text-primary whitespace-nowrap">
                          {formatIDR(tr.amount)}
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
            {items.map((item) => {
              if (item.kind === "transaction") {
                const tx = item.data;
                const isIncome = tx.type === "INCOME";
                const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
                const wallet = walletMap.get(tx.walletId);

                return (
                  <div key={tx.id} className="py-2.5 min-h-[44px] flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-text-primary">
                        {tx.note || (isIncome ? "Pemasukan" : "Pengeluaran")}
                      </h4>
                      <p className="text-[11px] text-text-tertiary mt-0.5">
                        {cat?.name || (isIncome ? "Pemasukan" : "Pengeluaran")} · {wallet?.name || "Dompet"}
                      </p>
                    </div>
                    <div className="text-right">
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
                  </div>
                );
              } else {
                const tr = item.data;
                const sourceWallet = walletMap.get(tr.sourceWalletId);
                const destWallet = walletMap.get(tr.destinationWalletId);

                return (
                  <div key={tr.id} className="py-2.5 min-h-[44px] flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-text-primary">
                        Transfer {tr.note ? `· ${tr.note}` : ""}
                      </h4>
                      <p className="text-[11px] text-text-tertiary mt-0.5">
                        {sourceWallet?.name} → {destWallet?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold text-text-primary tabular-nums block">
                        {formatIDR(tr.amount)}
                      </span>
                      <span className="text-[10px] text-text-tertiary tabular-nums block mt-0.5">
                        {formatDisplayDate(tr.transferDate)}
                      </span>
                    </div>
                  </div>
                );
              }
            })}
          </div>
        </>
      )}
    </div>
  );
}
