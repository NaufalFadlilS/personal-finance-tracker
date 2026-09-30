export type WalletType = "CASH" | "BANK" | "EWALLET" | "OTHER";

export type TransactionType = "INCOME" | "EXPENSE";

export type DebtType = "DEBT" | "RECEIVABLE";

export type DebtStatus = "OPEN" | "PARTIAL" | "PAID" | "CANCELLED";

export type SavingsGoalStatus = "ACTIVE" | "COMPLETED" | "PAUSED" | "CANCELLED";

export type SyncStatus = "PENDING" | "SYNCING" | "SYNCED" | "FAILED" | "CONFLICT";

export type SyncOperationType = "CREATE" | "UPDATE" | "DELETE";

export type EntityType = 
  | "wallet" 
  | "category" 
  | "transaction" 
  | "transfer" 
  | "budget" 
  | "debt" 
  | "debt_payment" 
  | "savings_goal" 
  | "savings_contribution";

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  openingBalance: number; // in IDR (integer)
  isActive: boolean;
  createdAt: string; // ISO string
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface Transaction {
  id: string;
  walletId: string;
  categoryId?: string | null;
  type: TransactionType;
  amount: number; // always positive integer IDR
  transactionDate: string; // YYYY-MM-DD
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface Transfer {
  id: string;
  sourceWalletId: string;
  destinationWalletId: string;
  amount: number; // positive integer IDR
  transferDate: string; // YYYY-MM-DD
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  month: number; // 1 - 12
  year: number; // e.g. 2026
  amount: number; // positive integer IDR
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface DebtReceivable {
  id: string;
  type: DebtType;
  personName: string;
  description?: string | null;
  originalAmount: number; // positive integer IDR
  outstandingAmount: number; // integer IDR
  dueDate?: string | null; // YYYY-MM-DD
  status: DebtStatus;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface DebtReceivablePayment {
  id: string;
  itemId: string; // references DebtReceivable.id
  walletId: string;
  amount: number; // positive integer IDR
  paymentDate: string; // YYYY-MM-DD
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number; // positive integer IDR
  currentAmount: number; // integer IDR
  deadline?: string | null; // YYYY-MM-DD
  status: SavingsGoalStatus;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface SavingsGoalContribution {
  id: string;
  goalId: string;
  walletId: string;
  amount: number; // positive integer IDR
  contributionDate: string; // YYYY-MM-DD
  note?: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface SyncQueueItem {
  id: string; // operation_id
  entityType: EntityType;
  entityId: string;
  operation: SyncOperationType;
  payload: any;
  localVersion: number;
  status: SyncStatus;
  retryCount: number;
  lastError?: string | null;
  createdAt: string;
}

export interface FinancialSummary {
  income: number;
  expense: number;
  netCashFlow: number;
  transfersTotal?: number;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  color?: string;
  icon?: string;
}

export interface DailySummaryReport extends FinancialSummary {
  date: string;
  transactions: Transaction[];
  expenseByCategory: CategoryBreakdownItem[];
  incomeByCategory: CategoryBreakdownItem[];
}

export interface WeeklySummaryReport extends FinancialSummary {
  startDate: string; // Monday
  endDate: string; // Sunday
  dailyBreakdown: {
    date: string;
    dayName: string;
    income: number;
    expense: number;
    net: number;
  }[];
  expenseByCategory: CategoryBreakdownItem[];
  incomeByCategory: CategoryBreakdownItem[];
}

export interface MonthlySummaryReport extends FinancialSummary {
  month: number;
  year: number;
  startDate: string;
  endDate: string;
  expenseByCategory: CategoryBreakdownItem[];
  incomeByCategory: CategoryBreakdownItem[];
  dailyBreakdown: {
    date: string;
    day: number;
    income: number;
    expense: number;
    net: number;
  }[];
  previousMonthComparison?: {
    incomeDiff: number;
    expenseDiff: number;
    netDiff: number;
  };
}
