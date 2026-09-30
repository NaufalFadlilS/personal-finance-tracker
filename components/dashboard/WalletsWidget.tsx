"use client";

import React from "react";
import Link from "next/link";
import { Wallet, Transaction, Transfer, SavingsGoalContribution, DebtReceivablePayment } from "@/lib/types/finance";
import { calculateWalletBalance } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { WalletCards, ArrowUpRight, Plus, Building2, Smartphone, Banknote, HelpCircle } from "lucide-react";

interface WalletsWidgetProps {
  wallets: Wallet[];
  transactions: Transaction[];
  transfers: Transfer[];
  savingsContributions?: SavingsGoalContribution[];
  debtPayments?: { payment: DebtReceivablePayment; debtType: "DEBT" | "RECEIVABLE" }[];
  onAddWallet?: () => void;
}

export function WalletsWidget({
  wallets,
  transactions,
  transfers,
  savingsContributions = [],
  debtPayments = [],
  onAddWallet,
}: WalletsWidgetProps) {
  const getWalletIcon = (type: Wallet["type"]) => {
    switch (type) {
      case "BANK":
        return <Building2 className="w-4 h-4 text-sky-500" />;
      case "EWALLET":
        return <Smartphone className="w-4 h-4 text-emerald-500" />;
      case "CASH":
        return <Banknote className="w-4 h-4 text-amber-500" />;
      default:
        return <HelpCircle className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <WalletCards className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Dompet & Rekening
          </h3>
        </div>
        <Link
          href="/wallets"
          className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-700 flex items-center gap-0.5"
        >
          Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-2.5">
        {wallets.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            Belum ada wallet terdaftar.
          </div>
        ) : (
          wallets.map((w) => {
            const balance = calculateWalletBalance(
              w,
              transactions,
              transfers,
              savingsContributions,
              debtPayments
            );

            return (
              <div
                key={w.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700">
                    {getWalletIcon(w.type)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                      {w.name}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Saldo Awal: {formatIDR(w.openingBalance)}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`font-bold text-sm ${
                      balance < 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {formatIDR(balance)}
                  </span>
                  {balance < 0 && (
                    <span className="block text-[10px] text-rose-500 font-medium">
                      Overdraft
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
