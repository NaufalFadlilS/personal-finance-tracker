"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getLocalDB } from "../db/dexie";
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
  SyncStatus,
} from "../types/finance";
import {
  DEFAULT_INCOME_CATEGORIES,
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_WALLETS,
} from "../constants/defaults";
import {
  subscribeSyncState,
  enqueueMutation,
  syncNow as triggerSyncNow,
  initAutoSync,
} from "../sync/client";

interface FinanceContextType {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  transfers: Transfer[];
  budgets: Budget[];
  debts: DebtReceivable[];
  debtPayments: DebtReceivablePayment[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsGoalContribution[];
  
  // Sync & Connection status
  syncStatus: SyncStatus;
  pendingCount: number;
  isOnline: boolean;
  lastSyncedAt?: string;
  syncError?: string | null;
  triggerSync: () => Promise<void>;

  // Actions
  addTransaction: (data: {
    walletId: string;
    categoryId?: string | null;
    type: "INCOME" | "EXPENSE";
    amount: number;
    transactionDate: string;
    note?: string | null;
  }) => Promise<Transaction>;
  editTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;

  addTransfer: (data: {
    sourceWalletId: string;
    destinationWalletId: string;
    amount: number;
    transferDate: string;
    note?: string | null;
  }) => Promise<Transfer>;
  removeTransfer: (id: string) => Promise<void>;

  addWallet: (data: {
    name: string;
    type: Wallet["type"];
    openingBalance: number;
    isActive: boolean;
  }) => Promise<Wallet>;
  editWallet: (id: string, data: Partial<Wallet>) => Promise<void>;
  removeWallet: (id: string) => Promise<void>;

  addCategory: (data: {
    name: string;
    type: "INCOME" | "EXPENSE";
    icon?: string;
    color?: string;
  }) => Promise<Category>;

  addBudget: (data: {
    categoryId: string;
    month: number;
    year: number;
    amount: number;
  }) => Promise<Budget>;
  removeBudget: (id: string) => Promise<void>;

  addDebtReceivable: (data: {
    type: "DEBT" | "RECEIVABLE";
    personName: string;
    description?: string | null;
    originalAmount: number;
    dueDate?: string | null;
  }) => Promise<DebtReceivable>;
  payDebtReceivable: (
    itemId: string,
    walletId: string,
    amount: number,
    paymentDate: string,
    note?: string | null
  ) => Promise<void>;

  addSavingsGoal: (data: {
    name: string;
    targetAmount: number;
    deadline?: string | null;
  }) => Promise<SavingsGoal>;
  contributeSavingsGoal: (
    goalId: string,
    walletId: string,
    amount: number,
    contributionDate: string,
    note?: string | null
  ) => Promise<void>;

  refresh: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [debts, setDebts] = useState<DebtReceivable[]>([]);
  const [debtPayments, setDebtPayments] = useState<DebtReceivablePayment[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [savingsContributions, setSavingsContributions] = useState<SavingsGoalContribution[]>([]);

  const [syncStatus, setSyncStatus] = useState<SyncStatus>("SYNCED");
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | undefined>();
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // Load all local data from Dexie
  const loadLocalData = useCallback(async () => {
    try {
      const db = getLocalDB();

      // Check if DB needs initial seeding
      const catCount = await db.categories.count();
      if (catCount === 0) {
        const now = new Date().toISOString();
        const initialCats: Category[] = [
          ...DEFAULT_INCOME_CATEGORIES,
          ...DEFAULT_EXPENSE_CATEGORIES,
        ].map((c) => ({
          ...c,
          createdAt: now,
          updatedAt: now,
          version: 1,
        }));
        await db.categories.bulkPut(initialCats);

        const initialWallets: Wallet[] = DEFAULT_WALLETS.map((w) => ({
          ...w,
          createdAt: now,
          updatedAt: now,
          version: 1,
        }));
        await db.wallets.bulkPut(initialWallets);
      }

      const [wList, cList, txList, trList, bList, dList, dpList, sgList, scList] =
        await Promise.all([
          db.wallets.filter((w) => !w.isDeleted).toArray(),
          db.categories.filter((c) => !c.isDeleted).toArray(),
          db.transactions.filter((t) => !t.isDeleted).toArray(),
          db.transfers.filter((tr) => !tr.isDeleted).toArray(),
          db.budgets.filter((b) => !b.isDeleted).toArray(),
          db.debts.filter((d) => !d.isDeleted).toArray(),
          db.debt_payments.filter((dp) => !dp.isDeleted).toArray(),
          db.savings_goals.filter((g) => !g.isDeleted).toArray(),
          db.savings_contributions.filter((c) => !c.isDeleted).toArray(),
        ]);

      setWallets(wList);
      setCategories(cList);
      setTransactions(txList.sort((a, b) => b.transactionDate.localeCompare(a.transactionDate)));
      setTransfers(trList.sort((a, b) => b.transferDate.localeCompare(a.transferDate)));
      setBudgets(bList);
      setDebts(dList);
      setDebtPayments(dpList);
      setSavingsGoals(sgList);
      setSavingsContributions(scList);
    } catch (err) {
      console.error("Failed to load local IndexedDB data:", err);
    }
  }, []);

  // Initialize
  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Initial load
    loadLocalData();

    // Subscribe to sync state
    const unsubscribe = subscribeSyncState((state) => {
      setSyncStatus(state.status);
      setPendingCount(state.pendingCount);
      setLastSyncedAt(state.lastSyncedAt);
      setSyncError(state.error || null);
    });

    // Auto-sync listeners
    initAutoSync();

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      unsubscribe();
    };
  }, [loadLocalData]);

  // Sync trigger
  const triggerSync = async () => {
    await triggerSyncNow();
    await loadLocalData();
  };

  // Transaction mutations
  const addTransaction = async (data: {
    walletId: string;
    categoryId?: string | null;
    type: "INCOME" | "EXPENSE";
    amount: number;
    transactionDate: string;
    note?: string | null;
  }) => {
    const db = getLocalDB();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newTx: Transaction = {
      id,
      walletId: data.walletId,
      categoryId: data.categoryId,
      type: data.type,
      amount: data.amount,
      transactionDate: data.transactionDate,
      note: data.note,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    await db.transactions.put(newTx);
    await enqueueMutation("transaction", id, "CREATE", newTx, 1);
    await loadLocalData();
    return newTx;
  };

  const editTransaction = async (id: string, data: Partial<Transaction>) => {
    const db = getLocalDB();
    const existing = await db.transactions.get(id);
    if (!existing) return;

    const updated: Transaction = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
      version: existing.version + 1,
    };

    await db.transactions.put(updated);
    await enqueueMutation("transaction", id, "UPDATE", updated, updated.version);
    await loadLocalData();
  };

  const removeTransaction = async (id: string) => {
    const db = getLocalDB();
    const existing = await db.transactions.get(id);
    if (!existing) return;

    const softDeleted: Transaction = {
      ...existing,
      isDeleted: true,
      updatedAt: new Date().toISOString(),
      version: existing.version + 1,
    };

    await db.transactions.put(softDeleted);
    await enqueueMutation("transaction", id, "DELETE", { isDeleted: true }, softDeleted.version);
    await loadLocalData();
  };

  // Transfer mutations
  const addTransfer = async (data: {
    sourceWalletId: string;
    destinationWalletId: string;
    amount: number;
    transferDate: string;
    note?: string | null;
  }) => {
    const db = getLocalDB();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newTr: Transfer = {
      id,
      sourceWalletId: data.sourceWalletId,
      destinationWalletId: data.destinationWalletId,
      amount: data.amount,
      transferDate: data.transferDate,
      note: data.note,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    await db.transfers.put(newTr);
    await enqueueMutation("transfer", id, "CREATE", newTr, 1);
    await loadLocalData();
    return newTr;
  };

  const removeTransfer = async (id: string) => {
    const db = getLocalDB();
    const existing = await db.transfers.get(id);
    if (!existing) return;

    const softDeleted: Transfer = {
      ...existing,
      isDeleted: true,
      updatedAt: new Date().toISOString(),
      version: existing.version + 1,
    };

    await db.transfers.put(softDeleted);
    await enqueueMutation("transfer", id, "DELETE", { isDeleted: true }, softDeleted.version);
    await loadLocalData();
  };

  // Wallet mutations
  const addWallet = async (data: {
    name: string;
    type: Wallet["type"];
    openingBalance: number;
    isActive: boolean;
  }) => {
    const db = getLocalDB();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newWallet: Wallet = {
      id,
      name: data.name,
      type: data.type,
      openingBalance: data.openingBalance,
      isActive: data.isActive,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    await db.wallets.put(newWallet);
    await enqueueMutation("wallet", id, "CREATE", newWallet, 1);
    await loadLocalData();
    return newWallet;
  };

  const editWallet = async (id: string, data: Partial<Wallet>) => {
    const db = getLocalDB();
    const existing = await db.wallets.get(id);
    if (!existing) return;

    const updated: Wallet = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
      version: existing.version + 1,
    };

    await db.wallets.put(updated);
    await enqueueMutation("wallet", id, "UPDATE", updated, updated.version);
    await loadLocalData();
  };

  const removeWallet = async (id: string) => {
    const db = getLocalDB();
    const existing = await db.wallets.get(id);
    if (!existing) return;

    const softDeleted: Wallet = {
      ...existing,
      isDeleted: true,
      isActive: false,
      updatedAt: new Date().toISOString(),
      version: existing.version + 1,
    };

    await db.wallets.put(softDeleted);
    await enqueueMutation("wallet", id, "DELETE", { isDeleted: true }, softDeleted.version);
    await loadLocalData();
  };

  // Category mutations
  const addCategory = async (data: {
    name: string;
    type: "INCOME" | "EXPENSE";
    icon?: string;
    color?: string;
  }) => {
    const db = getLocalDB();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newCat: Category = {
      id,
      name: data.name,
      type: data.type,
      icon: data.icon,
      color: data.color,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    await db.categories.put(newCat);
    await enqueueMutation("category", id, "CREATE", newCat, 1);
    await loadLocalData();
    return newCat;
  };

  // Budget mutations
  const addBudget = async (data: {
    categoryId: string;
    month: number;
    year: number;
    amount: number;
  }) => {
    const db = getLocalDB();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newBudget: Budget = {
      id,
      categoryId: data.categoryId,
      month: data.month,
      year: data.year,
      amount: data.amount,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    await db.budgets.put(newBudget);
    await enqueueMutation("budget", id, "CREATE", newBudget, 1);
    await loadLocalData();
    return newBudget;
  };

  const removeBudget = async (id: string) => {
    const db = getLocalDB();
    const existing = await db.budgets.get(id);
    if (!existing) return;

    const softDeleted: Budget = {
      ...existing,
      isDeleted: true,
      updatedAt: new Date().toISOString(),
      version: existing.version + 1,
    };

    await db.budgets.put(softDeleted);
    await enqueueMutation("budget", id, "DELETE", { isDeleted: true }, softDeleted.version);
    await loadLocalData();
  };

  // Debt & Receivable mutations
  const addDebtReceivable = async (data: {
    type: "DEBT" | "RECEIVABLE";
    personName: string;
    description?: string | null;
    originalAmount: number;
    dueDate?: string | null;
  }) => {
    const db = getLocalDB();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newItem: DebtReceivable = {
      id,
      type: data.type,
      personName: data.personName,
      description: data.description,
      originalAmount: data.originalAmount,
      outstandingAmount: data.originalAmount,
      dueDate: data.dueDate,
      status: "OPEN",
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    await db.debts.put(newItem);
    await enqueueMutation("debt", id, "CREATE", newItem, 1);
    await loadLocalData();
    return newItem;
  };

  const payDebtReceivable = async (
    itemId: string,
    walletId: string,
    amount: number,
    paymentDate: string,
    note?: string | null
  ) => {
    const db = getLocalDB();
    const item = await db.debts.get(itemId);
    if (!item) return;

    const payId = crypto.randomUUID();
    const now = new Date().toISOString();

    const payment: DebtReceivablePayment = {
      id: payId,
      itemId,
      walletId,
      amount,
      paymentDate,
      note,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    const newOutstanding = Math.max(0, item.outstandingAmount - amount);
    const newStatus = newOutstanding === 0 ? "PAID" : "PARTIAL";

    const updatedItem: DebtReceivable = {
      ...item,
      outstandingAmount: newOutstanding,
      status: newStatus,
      updatedAt: now,
      version: item.version + 1,
    };

    await db.debt_payments.put(payment);
    await db.debts.put(updatedItem);

    await enqueueMutation("debt_payment", payId, "CREATE", payment, 1);
    await enqueueMutation("debt", itemId, "UPDATE", updatedItem, updatedItem.version);
    await loadLocalData();
  };

  // Savings Goal mutations
  const addSavingsGoal = async (data: {
    name: string;
    targetAmount: number;
    deadline?: string | null;
  }) => {
    const db = getLocalDB();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newGoal: SavingsGoal = {
      id,
      name: data.name,
      targetAmount: data.targetAmount,
      currentAmount: 0,
      deadline: data.deadline,
      status: "ACTIVE",
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    await db.savings_goals.put(newGoal);
    await enqueueMutation("savings_goal", id, "CREATE", newGoal, 1);
    await loadLocalData();
    return newGoal;
  };

  const contributeSavingsGoal = async (
    goalId: string,
    walletId: string,
    amount: number,
    contributionDate: string,
    note?: string | null
  ) => {
    const db = getLocalDB();
    const goal = await db.savings_goals.get(goalId);
    if (!goal) return;

    const contribId = crypto.randomUUID();
    const now = new Date().toISOString();

    const contribution: SavingsGoalContribution = {
      id: contribId,
      goalId,
      walletId,
      amount,
      contributionDate,
      note,
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    const newCurrent = goal.currentAmount + amount;
    const newStatus = newCurrent >= goal.targetAmount ? "COMPLETED" : goal.status;

    const updatedGoal: SavingsGoal = {
      ...goal,
      currentAmount: newCurrent,
      status: newStatus,
      updatedAt: now,
      version: goal.version + 1,
    };

    await db.savings_contributions.put(contribution);
    await db.savings_goals.put(updatedGoal);

    await enqueueMutation("savings_contribution", contribId, "CREATE", contribution, 1);
    await enqueueMutation("savings_goal", goalId, "UPDATE", updatedGoal, updatedGoal.version);
    await loadLocalData();
  };

  return (
    <FinanceContext.Provider
      value={{
        wallets,
        categories,
        transactions,
        transfers,
        budgets,
        debts,
        debtPayments,
        savingsGoals,
        savingsContributions,
        syncStatus,
        pendingCount,
        isOnline,
        lastSyncedAt,
        syncError,
        triggerSync,
        addTransaction,
        editTransaction,
        removeTransaction,
        addTransfer,
        removeTransfer,
        addWallet,
        editWallet,
        removeWallet,
        addCategory,
        addBudget,
        removeBudget,
        addDebtReceivable,
        payDebtReceivable,
        addSavingsGoal,
        contributeSavingsGoal,
        refresh: loadLocalData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return context;
}
