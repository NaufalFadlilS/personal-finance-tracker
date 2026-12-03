"use client";

import React from "react";
import Link from "next/link";
import {
  Wallet,
  Transaction,
  Transfer,
  SavingsGoalContribution,
  DebtReceivablePayment,
} from "@/lib/types/finance";
import { calculateWalletBalance } from "@/lib/finance/engine";
import { formatIDR } from "@/lib/formatting/currency";
import { ArrowUpRight } from "lucide-react";

export interface WalletsWidgetProps {
  wallets: Wallet[];
  transactions: Transaction[];
  transfers: Transfer[];
  savingsContributions?: SavingsGoalContribution[];
  debtPayments?: { payment: DebtReceivablePayment; debtType: "DEBT" | "RECEIVABLE" }[];
}

export function WalletsWidget({
  wallets,
  transactions,
  transfers,
  savingsContributions = [],
  debtPayments = [],
}: WalletsWidgetProps) {
  const getWalletTypeLabel = (type: Wallet["type"]) => {
    switch (type) {
      case "BANK":
        return "Bank";
      case "EWALLET":
        return "E-Wallet";
      case "CASH":
        return "Tunai";
      default:
        return "Lainnya";
    }
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Dompet & Rekening
          </h3>
          <p className="text-xs text-text-tertiary">
            Saldo per akun penyimpanan
          </p>
        </div>
        <Link
          href="/wallets"
          className="text-xs font-medium text-accent hover:underline flex items-center gap-0.5"
        >
          Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Wallets List: Dense, calm, utilitarian (DESIGN Section 10 & 17) */}
      <div className="divide-y divide-border flex-1">
        {wallets.length === 0 ? (
          <div className="py-8 text-center text-xs text-text-tertiary">
            Belum ada dompet terdaftar.
          </div>
        ) : (
          wallets.slice(0, 5).map((w) => {
            const balance = calculateWalletBalance(
              w,
              transactions,
              transfers,
              savingsContributions,
              debtPayments
            );
            const isNegative = balance < 0;

            return (
              <div
                key={w.id}
                className="py-2.5 flex items-center justify-between hover:bg-surface-muted/40 transition-colors px-1"
              >
                <div>
                  <h4 className="text-xs sm:text-sm font-medium text-text-primary">
                    {w.name}
                  </h4>
                  <span className="text-[11px] text-text-tertiary">
                    {getWalletTypeLabel(w.type)}
                  </span>
                </div>

                <div className="text-right">
                  <span
                    className={`text-xs sm:text-sm font-semibold tabular-nums ${
                      isNegative ? "text-expense" : "text-text-primary"
                    }`}
                  >
                    {formatIDR(balance, { useMinusSignChar: true })}
                  </span>
                  {isNegative && (
                    <span className="block text-[10px] text-expense font-medium">
                      Di bawah nol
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
