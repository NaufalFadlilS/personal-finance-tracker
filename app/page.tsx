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
import { CategoryBreakdownWidget } from "@/components/dashboard/CategoryBreakdownWidget";
import { RecentTransactionsWidget } from "@/components/dashboard/RecentTransactionsWidget";
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal";
import { DebtWidget } from "@/components/dashboard/DebtWidget";
import { SavingsGoalWidget } from "@/components/dashboard/SavingsGoalWidget";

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
  const [modalDefaultType, setModalDefaultType] = useState<"EXPENSE" | "INCOME" | "TRANSFER">("EXPENSE");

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

  const handleOpenAddModal = (type: "EXPENSE" | "INCOME" | "TRANSFER" = "EXPENSE") => {
    setModalDefaultType(type);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* 1. Primary Balance Block with Greeting and Quick Actions (DESIGN.md Section 10 & 11) */}
      <OverviewCards
        totalBalance={totalBalance}
        monthIncome={monthSummary.income}
        monthExpense={monthSummary.expense}
        monthNet={monthSummary.netCashFlow}
        todayIncome={todaySummary.income}
        todayExpense={todaySummary.expense}
        todayNet={todaySummary.netCashFlow}
        onOpenAddModal={handleOpenAddModal}
      />

      {/* 2. Grid: Cash Flow Trend (Left) & Wallets (Right) (DESIGN.md Section 10) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <CashFlowChart transactions={transactions} />
        </div>
        <div className="lg:col-span-5">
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
        </div>
      </div>

      {/* 3. Full-width Recent Transactions Ledger (DESIGN.md Section 10 & 12) */}
      <RecentTransactionsWidget
        transactions={transactions}
        transfers={transfers}
        categories={categories}
        wallets={wallets}
        onOpenAddModal={() => handleOpenAddModal("EXPENSE")}
      />

      {/* 4. Grid: Budget Status (Left) & Category Spending (Right) (DESIGN.md Section 10) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BudgetProgressWidget
          budgets={budgets}
          transactions={monthTransactions}
          categories={categories}
        />
        <CategoryBreakdownWidget
          transactions={monthTransactions}
          categories={categories}
        />
      </div>

      {/* 5. Utility Summary: Debts & Savings Goals (Compact) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SavingsGoalWidget goals={savingsGoals} contributions={savingsContributions} />
        <DebtWidget items={debts} payments={debtPayments} />
      </div>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultType={modalDefaultType}
      />
    </div>
  );
}
