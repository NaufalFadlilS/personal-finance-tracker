import { describe, it, expect } from "vitest";
import {
  calculateWalletBalance,
  calculateTotalBalance,
  calculateFinancialSummary,
  calculateDailySummary,
  calculateWeeklySummary,
  calculateMonthlySummary,
  calculateBudgetUsage,
  calculateDebtSummary,
  calculateSavingsGoalProgress,
} from "../../lib/finance/engine";
import {
  Wallet,
  Transaction,
  Transfer,
  Budget,
  DebtReceivable,
  DebtReceivablePayment,
  SavingsGoal,
  SavingsGoalContribution,
  Category,
} from "../../lib/types/finance";

describe("FinTrack Financial Domain Engine", () => {
  const mockWallets: Wallet[] = [
    {
      id: "w-bca",
      name: "BCA",
      type: "BANK",
      openingBalance: 3000000,
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    },
    {
      id: "w-dana",
      name: "DANA",
      type: "EWALLET",
      openingBalance: 500000,
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    },
  ];

  const mockCategories: Category[] = [
    {
      id: "cat-food",
      name: "Makanan",
      type: "EXPENSE",
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    },
    {
      id: "cat-salary",
      name: "Gaji",
      type: "INCOME",
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    },
  ];

  it("calculates basic income and expense properly", () => {
    const transactions: Transaction[] = [
      {
        id: "tx-1",
        walletId: "w-bca",
        type: "INCOME",
        amount: 2000000,
        transactionDate: "2026-09-15",
        createdAt: "2026-09-15T00:00:00Z",
        updatedAt: "2026-09-15T00:00:00Z",
        version: 1,
      },
      {
        id: "tx-2",
        walletId: "w-bca",
        type: "EXPENSE",
        amount: 500000,
        transactionDate: "2026-09-16",
        createdAt: "2026-09-16T00:00:00Z",
        updatedAt: "2026-09-16T00:00:00Z",
        version: 1,
      },
    ];

    // Opening 3.000.000 + 2.000.000 - 500.000 = 4.500.000
    const bcaBalance = calculateWalletBalance(mockWallets[0], transactions, []);
    expect(bcaBalance).toBe(4500000);
  });

  it("allows and handles negative balance correctly", () => {
    const transactions: Transaction[] = [
      {
        id: "tx-overdraft",
        walletId: "w-dana",
        type: "EXPENSE",
        amount: 800000, // 500.000 opening - 800.000 = -300.000
        transactionDate: "2026-09-16",
        createdAt: "2026-09-16T00:00:00Z",
        updatedAt: "2026-09-16T00:00:00Z",
        version: 1,
      },
    ];

    const danaBalance = calculateWalletBalance(mockWallets[1], transactions, []);
    expect(danaBalance).toBe(-300000);
  });

  it("satisfies Financial Invariant B: Conservation of Assets across transfers", () => {
    const initialTotal = calculateTotalBalance(mockWallets, [], []);
    expect(initialTotal).toBe(3500000);

    const transfers: Transfer[] = [
      {
        id: "tr-1",
        sourceWalletId: "w-bca",
        destinationWalletId: "w-dana",
        amount: 500000,
        transferDate: "2026-09-20",
        createdAt: "2026-09-20T00:00:00Z",
        updatedAt: "2026-09-20T00:00:00Z",
        version: 1,
      },
    ];

    const bcaBalanceAfter = calculateWalletBalance(mockWallets[0], [], transfers);
    const danaBalanceAfter = calculateWalletBalance(mockWallets[1], [], transfers);

    expect(bcaBalanceAfter).toBe(2500000); // 3.000.000 - 500.000
    expect(danaBalanceAfter).toBe(1000000); // 500.000 + 500.000

    const totalAfterTransfer = calculateTotalBalance(mockWallets, [], transfers);
    expect(totalAfterTransfer).toBe(initialTotal);
    expect(totalAfterTransfer).toBe(3500000);
  });

  it("calculates daily summary with net cash flow and transfers excluded from net", () => {
    const transactions: Transaction[] = [
      {
        id: "tx-inc",
        walletId: "w-bca",
        categoryId: "cat-salary",
        type: "INCOME",
        amount: 5000000,
        transactionDate: "2026-09-30",
        createdAt: "2026-09-30T00:00:00Z",
        updatedAt: "2026-09-30T00:00:00Z",
        version: 1,
      },
      {
        id: "tx-exp",
        walletId: "w-bca",
        categoryId: "cat-food",
        type: "EXPENSE",
        amount: 50000,
        transactionDate: "2026-09-30",
        createdAt: "2026-09-30T00:00:00Z",
        updatedAt: "2026-09-30T00:00:00Z",
        version: 1,
      },
    ];

    const transfers: Transfer[] = [
      {
        id: "tr-sep30",
        sourceWalletId: "w-bca",
        destinationWalletId: "w-dana",
        amount: 1000000,
        transferDate: "2026-09-30",
        createdAt: "2026-09-30T00:00:00Z",
        updatedAt: "2026-09-30T00:00:00Z",
        version: 1,
      },
    ];

    const daily = calculateDailySummary("2026-09-30", transactions, mockCategories, transfers);
    expect(daily.income).toBe(5000000);
    expect(daily.expense).toBe(50000);
    expect(daily.netCashFlow).toBe(4950000); // 5.000.000 - 50.000
    expect(daily.transfersTotal).toBe(1000000);
  });

  it("calculates weekly report based on Monday to Sunday range", () => {
    // 2026-09-30 is Wednesday.
    // Week runs Monday 2026-09-28 to Sunday 2026-10-04
    const transactions: Transaction[] = [
      {
        id: "tx-mon",
        walletId: "w-bca",
        type: "EXPENSE",
        amount: 20000,
        transactionDate: "2026-09-28",
        createdAt: "2026-09-28T00:00:00Z",
        updatedAt: "2026-09-28T00:00:00Z",
        version: 1,
      },
      {
        id: "tx-wed",
        walletId: "w-bca",
        type: "EXPENSE",
        amount: 30000,
        transactionDate: "2026-09-30",
        createdAt: "2026-09-30T00:00:00Z",
        updatedAt: "2026-09-30T00:00:00Z",
        version: 1,
      },
      {
        id: "tx-sun",
        walletId: "w-bca",
        type: "EXPENSE",
        amount: 50000,
        transactionDate: "2026-10-04",
        createdAt: "2026-10-04T00:00:00Z",
        updatedAt: "2026-10-04T00:00:00Z",
        version: 1,
      },
      {
        id: "tx-next-mon",
        walletId: "w-bca",
        type: "EXPENSE",
        amount: 100000,
        transactionDate: "2026-10-05", // Out of week!
        createdAt: "2026-10-05T00:00:00Z",
        updatedAt: "2026-10-05T00:00:00Z",
        version: 1,
      },
    ];

    const weekly = calculateWeeklySummary("2026-09-30", transactions, mockCategories);
    expect(weekly.startDate).toBe("2026-09-28");
    expect(weekly.endDate).toBe("2026-10-04");
    expect(weekly.expense).toBe(100000); // 20k + 30k + 50k (100k next week excluded)
    expect(weekly.dailyBreakdown.length).toBe(7);
  });

  it("calculates budget usage and handles over-budget (>100%)", () => {
    const budget: Budget = {
      id: "b-1",
      categoryId: "cat-food",
      month: 9,
      year: 2026,
      amount: 1000000,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    };

    const transactions: Transaction[] = [
      {
        id: "tx-f1",
        walletId: "w-bca",
        categoryId: "cat-food",
        type: "EXPENSE",
        amount: 750000,
        transactionDate: "2026-09-10",
        createdAt: "2026-09-10T00:00:00Z",
        updatedAt: "2026-09-10T00:00:00Z",
        version: 1,
      },
    ];

    const underBudget = calculateBudgetUsage(budget, transactions);
    expect(underBudget.spent).toBe(750000);
    expect(underBudget.remaining).toBe(250000);
    expect(underBudget.percentage).toBe(75);
    expect(underBudget.isOverBudget).toBe(false);

    // Add extra expense exceeding budget
    transactions.push({
      id: "tx-f2",
      walletId: "w-bca",
      categoryId: "cat-food",
      type: "EXPENSE",
      amount: 350000,
      transactionDate: "2026-09-25",
      createdAt: "2026-09-25T00:00:00Z",
      updatedAt: "2026-09-25T00:00:00Z",
      version: 1,
    });

    const overBudget = calculateBudgetUsage(budget, transactions);
    expect(overBudget.spent).toBe(1100000);
    expect(overBudget.remaining).toBe(-100000);
    expect(overBudget.percentage).toBe(110);
    expect(overBudget.isOverBudget).toBe(true);
  });

  it("calculates debt and receivable balances with partial payments", () => {
    const debtItems: DebtReceivable[] = [
      {
        id: "item-rec-1",
        type: "RECEIVABLE",
        personName: "Budi",
        originalAmount: 1000000,
        outstandingAmount: 1000000,
        status: "OPEN",
        createdAt: "2026-09-01T00:00:00Z",
        updatedAt: "2026-09-01T00:00:00Z",
        version: 1,
      },
      {
        id: "item-debt-1",
        type: "DEBT",
        personName: "Bank Mandiri",
        originalAmount: 5000000,
        outstandingAmount: 5000000,
        status: "OPEN",
        createdAt: "2026-09-01T00:00:00Z",
        updatedAt: "2026-09-01T00:00:00Z",
        version: 1,
      },
    ];

    const payments: DebtReceivablePayment[] = [
      {
        id: "pay-1",
        itemId: "item-rec-1",
        walletId: "w-bca",
        amount: 300000, // Budi paid back 300.000 -> remaining 700.000
        paymentDate: "2026-09-15",
        createdAt: "2026-09-15T00:00:00Z",
        updatedAt: "2026-09-15T00:00:00Z",
        version: 1,
      },
      {
        id: "pay-2",
        itemId: "item-debt-1",
        walletId: "w-bca",
        amount: 2000000, // We paid 2.000.000 -> remaining 3.000.000
        paymentDate: "2026-09-20",
        createdAt: "2026-09-20T00:00:00Z",
        updatedAt: "2026-09-20T00:00:00Z",
        version: 1,
      },
    ];

    const summary = calculateDebtSummary(debtItems, payments);
    expect(summary.totalReceivable).toBe(700000);
    expect(summary.totalDebt).toBe(3000000);
    expect(summary.netPosition).toBe(-2300000);
  });

  it("calculates savings goal progress and completion accurately", () => {
    const goal: SavingsGoal = {
      id: "goal-laptop",
      name: "Beli Laptop",
      targetAmount: 10000000,
      currentAmount: 0,
      status: "ACTIVE",
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    };

    const contributions: SavingsGoalContribution[] = [
      {
        id: "sg-1",
        goalId: "goal-laptop",
        walletId: "w-bca",
        amount: 6500000,
        contributionDate: "2026-09-10",
        createdAt: "2026-09-10T00:00:00Z",
        updatedAt: "2026-09-10T00:00:00Z",
        version: 1,
      },
    ];

    const progress = calculateSavingsGoalProgress(goal, contributions);
    expect(progress.currentAmount).toBe(6500000);
    expect(progress.remaining).toBe(3500000);
    expect(progress.percentage).toBe(65);
    expect(progress.isAchieved).toBe(false);

    // Complete the goal
    contributions.push({
      id: "sg-2",
      goalId: "goal-laptop",
      walletId: "w-bca",
      amount: 3500000,
      contributionDate: "2026-09-25",
      createdAt: "2026-09-25T00:00:00Z",
      updatedAt: "2026-09-25T00:00:00Z",
      version: 1,
    });

    const completedProgress = calculateSavingsGoalProgress(goal, contributions);
    expect(completedProgress.currentAmount).toBe(10000000);
    expect(completedProgress.remaining).toBe(0);
    expect(completedProgress.percentage).toBe(100);
    expect(completedProgress.isAchieved).toBe(true);
  });
});
