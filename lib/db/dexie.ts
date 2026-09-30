import Dexie, { type Table } from "dexie";
import {
  Wallet,
  Category,
  Transaction,
  Transfer,
  Budget,
  DebtReceivable,
  DebtReceivablePayment,
  SavingsGoal,
  SavingsGoalContribution,
  SyncQueueItem,
} from "../types/finance";

export interface AppMetadata {
  key: string;
  value: any;
}

export class FinTrackDatabase extends Dexie {
  wallets!: Table<Wallet, string>;
  categories!: Table<Category, string>;
  transactions!: Table<Transaction, string>;
  transfers!: Table<Transfer, string>;
  budgets!: Table<Budget, string>;
  debts!: Table<DebtReceivable, string>;
  debt_payments!: Table<DebtReceivablePayment, string>;
  savings_goals!: Table<SavingsGoal, string>;
  savings_contributions!: Table<SavingsGoalContribution, string>;
  sync_queue!: Table<SyncQueueItem, string>;
  metadata!: Table<AppMetadata, string>;

  constructor() {
    super("FinTrackDB");

    this.version(1).stores({
      wallets: "id, type, isActive, version, isDeleted",
      categories: "id, type, isActive, version, isDeleted",
      transactions: "id, walletId, categoryId, type, transactionDate, version, isDeleted",
      transfers: "id, sourceWalletId, destinationWalletId, transferDate, version, isDeleted",
      budgets: "id, categoryId, month, year, [categoryId+month+year], version, isDeleted",
      debts: "id, type, status, version, isDeleted",
      debt_payments: "id, itemId, walletId, version, isDeleted",
      savings_goals: "id, status, version, isDeleted",
      savings_contributions: "id, goalId, walletId, version, isDeleted",
      sync_queue: "id, entityType, status, createdAt",
      metadata: "key",
    });
  }
}

// Client-side singleton
let dbInstance: FinTrackDatabase | null = null;

export function getLocalDB(): FinTrackDatabase {
  if (typeof window === "undefined") {
    // When running on server, return a proxy or lazily instantiate
    if (!dbInstance) dbInstance = new FinTrackDatabase();
    return dbInstance;
  }
  if (!dbInstance) {
    dbInstance = new FinTrackDatabase();
  }
  return dbInstance;
}
