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
  FinancialSummary,
  DailySummaryReport,
  WeeklySummaryReport,
  MonthlySummaryReport,
  CategoryBreakdownItem,
} from "../types/finance";
import { getWeekDateRange, getMonthDateRange, INDONESIAN_DAYS } from "../dates/dates";

/**
 * Calculates the balance for a specific wallet given opening balance,
 * transactions, transfers, savings contributions, and debt payments.
 */
export function calculateWalletBalance(
  wallet: Wallet,
  transactions: Transaction[],
  transfers: Transfer[],
  savingsContributions: SavingsGoalContribution[] = [],
  debtPayments: { payment: DebtReceivablePayment; debtType: "DEBT" | "RECEIVABLE" }[] = []
): number {
  let balance = wallet.openingBalance;

  // 1. Transactions on this wallet
  for (const tx of transactions) {
    if (tx.walletId === wallet.id && !tx.isDeleted) {
      if (tx.type === "INCOME") {
        balance += tx.amount;
      } else if (tx.type === "EXPENSE") {
        balance -= tx.amount;
      }
    }
  }

  // 2. Transfers
  for (const tr of transfers) {
    if (tr.isDeleted) continue;
    if (tr.sourceWalletId === wallet.id) {
      balance -= tr.amount;
    }
    if (tr.destinationWalletId === wallet.id) {
      balance += tr.amount;
    }
  }

  // 3. Savings Goal Contributions (allocating cash from wallet into savings)
  for (const sc of savingsContributions) {
    if (sc.walletId === wallet.id && !sc.isDeleted) {
      balance -= sc.amount;
    }
  }

  // 4. Debt & Receivable Payments
  for (const dp of debtPayments) {
    if (dp.payment.walletId === wallet.id && !dp.payment.isDeleted) {
      if (dp.debtType === "RECEIVABLE") {
        // Friend paid us back -> cash enters wallet
        balance += dp.payment.amount;
      } else if (dp.debtType === "DEBT") {
        // We paid back our debt -> cash leaves wallet
        balance -= dp.payment.amount;
      }
    }
  }

  return balance;
}

/**
 * Calculates total asset balance across all active (or specified) wallets.
 * Conservation rule: Transfers between wallets never alter total balance.
 */
export function calculateTotalBalance(
  wallets: Wallet[],
  transactions: Transaction[],
  transfers: Transfer[],
  savingsContributions: SavingsGoalContribution[] = [],
  debtPayments: { payment: DebtReceivablePayment; debtType: "DEBT" | "RECEIVABLE" }[] = []
): number {
  return wallets.reduce((total, wallet) => {
    return (
      total +
      calculateWalletBalance(
        wallet,
        transactions,
        transfers,
        savingsContributions,
        debtPayments
      )
    );
  }, 0);
}

/**
 * Calculates income, expense, and net cash flow for a set of transactions.
 * Transfers are explicitly excluded.
 */
export function calculateFinancialSummary(transactions: Transaction[]): FinancialSummary {
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (tx.isDeleted) continue;
    if (tx.type === "INCOME") {
      income += tx.amount;
    } else if (tx.type === "EXPENSE") {
      expense += tx.amount;
    }
  }

  return {
    income,
    expense,
    netCashFlow: income - expense,
  };
}

/**
 * Computes category breakdown for expense or income transactions.
 */
export function calculateCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  type: "INCOME" | "EXPENSE"
): CategoryBreakdownItem[] {
  const categoryMap = new Map<string, Category>();
  for (const cat of categories) {
    categoryMap.set(cat.id, cat);
  }

  const totals = new Map<string, number>();
  let totalAmount = 0;

  for (const tx of transactions) {
    if (tx.isDeleted || tx.type !== type) continue;
    const catId = tx.categoryId || "uncategorized";
    const current = totals.get(catId) || 0;
    totals.set(catId, current + tx.amount);
    totalAmount += tx.amount;
  }

  const breakdown: CategoryBreakdownItem[] = [];
  totals.forEach((amount, catId) => {
    const category = categoryMap.get(catId);
    const categoryName = category ? category.name : "Lainnya / Tanpa Kategori";
    const percentage = totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0;
    breakdown.push({
      categoryId: catId,
      categoryName,
      amount,
      percentage,
      color: category?.color,
      icon: category?.icon,
    });
  });

  return breakdown.sort((a, b) => b.amount - a.amount);
}

/**
 * Generates Daily Summary Report.
 */
export function calculateDailySummary(
  date: string,
  transactions: Transaction[],
  categories: Category[],
  transfers: Transfer[] = []
): DailySummaryReport {
  const dayTransactions = transactions.filter(
    (tx) => !tx.isDeleted && tx.transactionDate === date
  );
  const dayTransfers = transfers.filter(
    (tr) => !tr.isDeleted && tr.transferDate === date
  );

  const summary = calculateFinancialSummary(dayTransactions);
  const transfersTotal = dayTransfers.reduce((acc, tr) => acc + tr.amount, 0);

  return {
    date,
    income: summary.income,
    expense: summary.expense,
    netCashFlow: summary.netCashFlow,
    transfersTotal,
    transactions: dayTransactions,
    expenseByCategory: calculateCategoryBreakdown(dayTransactions, categories, "EXPENSE"),
    incomeByCategory: calculateCategoryBreakdown(dayTransactions, categories, "INCOME"),
  };
}

/**
 * Generates Weekly Summary Report (Monday -> Sunday).
 */
export function calculateWeeklySummary(
  targetDate: string,
  transactions: Transaction[],
  categories: Category[]
): WeeklySummaryReport {
  const { start, end } = getWeekDateRange(targetDate);
  const weekTransactions = transactions.filter(
    (tx) => !tx.isDeleted && tx.transactionDate >= start && tx.transactionDate <= end
  );

  const summary = calculateFinancialSummary(weekTransactions);

  // Daily breakdown for each of 7 days (Monday to Sunday)
  const [sYear, sMonth, sDay] = start.split("-").map(Number);
  const monday = new Date(Date.UTC(sYear, sMonth - 1, sDay));

  const dailyBreakdown = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday);
    cur.setUTCDate(monday.getUTCDate() + i);
    const dateFormatted = cur.toISOString().split("T")[0];
    const dayOfWeek = cur.getUTCDay();

    const forDay = weekTransactions.filter((tx) => tx.transactionDate === dateFormatted);
    const daySummary = calculateFinancialSummary(forDay);

    dailyBreakdown.push({
      date: dateFormatted,
      dayName: INDONESIAN_DAYS[dayOfWeek],
      income: daySummary.income,
      expense: daySummary.expense,
      net: daySummary.netCashFlow,
    });
  }

  return {
    startDate: start,
    endDate: end,
    income: summary.income,
    expense: summary.expense,
    netCashFlow: summary.netCashFlow,
    dailyBreakdown,
    expenseByCategory: calculateCategoryBreakdown(weekTransactions, categories, "EXPENSE"),
    incomeByCategory: calculateCategoryBreakdown(weekTransactions, categories, "INCOME"),
  };
}

/**
 * Generates Monthly Summary Report.
 */
export function calculateMonthlySummary(
  month: number,
  year: number,
  transactions: Transaction[],
  categories: Category[]
): MonthlySummaryReport {
  const { start, end } = getMonthDateRange(month, year);
  const monthTransactions = transactions.filter(
    (tx) => !tx.isDeleted && tx.transactionDate >= start && tx.transactionDate <= end
  );

  const summary = calculateFinancialSummary(monthTransactions);

  // Daily breakdown for each day of the month
  const lastDay = parseInt(end.split("-")[2], 10);
  const dailyBreakdown = [];
  const pad = (n: number) => n.toString().padStart(2, "0");

  for (let day = 1; day <= lastDay; day++) {
    const dateFormatted = `${year}-${pad(month)}-${pad(day)}`;
    const dayTx = monthTransactions.filter((tx) => tx.transactionDate === dateFormatted);
    const daySum = calculateFinancialSummary(dayTx);
    dailyBreakdown.push({
      date: dateFormatted,
      day,
      income: daySum.income,
      expense: daySum.expense,
      net: daySum.netCashFlow,
    });
  }

  // Previous month comparison
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const { start: pStart, end: pEnd } = getMonthDateRange(prevMonth, prevYear);
  const prevTx = transactions.filter(
    (tx) => !tx.isDeleted && tx.transactionDate >= pStart && tx.transactionDate <= pEnd
  );
  const prevSummary = calculateFinancialSummary(prevTx);

  return {
    month,
    year,
    startDate: start,
    endDate: end,
    income: summary.income,
    expense: summary.expense,
    netCashFlow: summary.netCashFlow,
    expenseByCategory: calculateCategoryBreakdown(monthTransactions, categories, "EXPENSE"),
    incomeByCategory: calculateCategoryBreakdown(monthTransactions, categories, "INCOME"),
    dailyBreakdown,
    previousMonthComparison: {
      incomeDiff: summary.income - prevSummary.income,
      expenseDiff: summary.expense - prevSummary.expense,
      netDiff: summary.netCashFlow - prevSummary.netCashFlow,
    },
  };
}

/**
 * Calculates budget usage for a specific budget item.
 */
export function calculateBudgetUsage(
  budget: Budget,
  transactions: Transaction[]
): {
  spent: number;
  remaining: number;
  percentage: number;
  isOverBudget: boolean;
} {
  const { start, end } = getMonthDateRange(budget.month, budget.year);

  // Spent is strictly expenses matching the category in the budget's month
  let spent = 0;
  for (const tx of transactions) {
    if (
      !tx.isDeleted &&
      tx.type === "EXPENSE" &&
      tx.categoryId === budget.categoryId &&
      tx.transactionDate >= start &&
      tx.transactionDate <= end
    ) {
      spent += tx.amount;
    }
  }

  const remaining = budget.amount - spent;
  const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;

  return {
    spent,
    remaining,
    percentage,
    isOverBudget: spent > budget.amount,
  };
}

/**
 * Calculates summary for Debt and Receivable.
 */
export function calculateDebtSummary(
  items: DebtReceivable[],
  payments: DebtReceivablePayment[]
): {
  totalReceivable: number;
  totalDebt: number;
  netPosition: number; // Receivable - Debt
} {
  let totalReceivable = 0;
  let totalDebt = 0;

  for (const item of items) {
    if (item.isDeleted || item.status === "CANCELLED") continue;

    // Recalculate outstanding amount from payments
    const itemPayments = payments
      .filter((p) => p.itemId === item.id && !p.isDeleted)
      .reduce((sum, p) => sum + p.amount, 0);

    const outstanding = Math.max(0, item.originalAmount - itemPayments);

    if (item.type === "RECEIVABLE") {
      totalReceivable += outstanding;
    } else {
      totalDebt += outstanding;
    }
  }

  return {
    totalReceivable,
    totalDebt,
    netPosition: totalReceivable - totalDebt,
  };
}

/**
 * Calculates savings goal progress and completion status.
 */
export function calculateSavingsGoalProgress(
  goal: SavingsGoal,
  contributions: SavingsGoalContribution[]
): {
  currentAmount: number;
  targetAmount: number;
  remaining: number;
  percentage: number;
  isAchieved: boolean;
} {
  const totalContributed = contributions
    .filter((c) => c.goalId === goal.id && !c.isDeleted)
    .reduce((sum, c) => sum + c.amount, 0);

  const currentAmount = totalContributed;
  const remaining = Math.max(0, goal.targetAmount - currentAmount);
  const percentage =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((currentAmount / goal.targetAmount) * 100))
      : 100;

  return {
    currentAmount,
    targetAmount: goal.targetAmount,
    remaining,
    percentage,
    isAchieved: currentAmount >= goal.targetAmount,
  };
}
