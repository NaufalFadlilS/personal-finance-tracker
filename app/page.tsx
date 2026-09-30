"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import {
  calculateTotalBalance,
  calculateFinancialSummary,
} from "@/lib/finance/engine";
import { getTodayDateString, getCurrentMonthAndYear, getMonthDateRange } from "@/lib/dates/dates";
import { OverviewCards } from "@/components/dashboard/OverviewCards";
import { CashFlowChart } from "@/components/dashboard/CashFlowChart";
import { WalletsWidget } from "@/components/dashboard/WalletsWidget";
import { BudgetProgressWidget } from "@/components/dashboard/BudgetProgressWidget";
import { SavingsGoalWidget } from "@/components/dashboard/SavingsGoalWidget";
import { DebtWidget } from "@/components/dashboard/DebtWidget";
import { RecentTransactionsWidget } from "@/components/dashboard/RecentTransactionsWidget";
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal";
import { Plus, ArrowLeftRight, TrendingDown, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const {
    wallets,
    categories,
    transactions,
    transfers,
    budgets,
    debts,
    debtPayments,
    savingsGoals,
    savingsContributions,
  } = useFinance();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const today = getTodayDateString();
  const { month, year } = getCurrentMonthAndYear();
  const { start: mStart, end: mEnd } = getMonthDateRange(month, year);

  // 1. Total Balance
  const totalBalance = calculateTotalBalance(
    wallets,
    transactions,
    transfers,
    savingsContributions,
    debtPayments.map((p) => {
      const parent = debts.find((d) => d.id === p.itemId);
      return { payment: p, debtType: (parent?.type || "DEBT") as "DEBT" | "RECEIVABLE" };
    })
  );

  // 2. Month transactions
  const monthTransactions = transactions.filter(
    (tx) => !tx.isDeleted && tx.transactionDate >= mStart && tx.transactionDate <= mEnd
  );
  const monthSummary = calculateFinancialSummary(monthTransactions);

  // 3. Today transactions
  const todayTransactions = transactions.filter(
    (tx) => !tx.isDeleted && tx.transactionDate === today
  );
  const todaySummary = calculateFinancialSummary(todayTransactions);

  return (
    <div className="space-y-6">
      {/* Top Welcome / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Ringkasan Keuangan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pantau arus kas, alokasi dompet, dan target finansial Anda secara real-time.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2">
          <button
            id="btn-quick-add-transaction"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Catat Transaksi</span>
          </button>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <OverviewCards
        totalBalance={totalBalance}
        monthIncome={monthSummary.income}
        monthExpense={monthSummary.expense}
        monthNet={monthSummary.netCashFlow}
        todayIncome={todaySummary.income}
        todayExpense={todaySummary.expense}
        todayNet={todaySummary.netCashFlow}
      />

      {/* Cash Flow Chart */}
      <CashFlowChart transactions={transactions} />

      {/* Grid: Wallets & Budgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WalletsWidget
          wallets={wallets}
          transactions={transactions}
          transfers={transfers}
          savingsContributions={savingsContributions}
          debtPayments={debtPayments.map((p) => {
            const parent = debts.find((d) => d.id === p.itemId);
            return { payment: p, debtType: (parent?.type || "DEBT") as "DEBT" | "RECEIVABLE" };
          })}
        />
        <BudgetProgressWidget
          budgets={budgets}
          transactions={monthTransactions}
          categories={categories}
        />
      </div>

      {/* Grid: Savings Goals & Debt/Receivables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SavingsGoalWidget goals={savingsGoals} contributions={savingsContributions} />
        <DebtWidget items={debts} payments={debtPayments} />
      </div>

      {/* Recent Transactions Table / List */}
      <RecentTransactionsWidget
        transactions={transactions}
        transfers={transfers}
        categories={categories}
        wallets={wallets}
        onOpenAddModal={() => setIsModalOpen(true)}
      />

      {/* In-page modal trigger */}
      <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
