import { getLocalDB } from "../db/dexie";
import {
  SyncQueueItem,
  SyncOperationType,
  EntityType,
  SyncStatus,
} from "../types/finance";

const INSTALLATION_KEY = "fintrack_installation_id";
const LAST_SYNC_VERSION_KEY = "fintrack_last_sync_version";

type SyncListener = (state: {
  status: SyncStatus;
  pendingCount: number;
  lastSyncedAt?: string;
  error?: string | null;
}) => void;

const listeners: Set<SyncListener> = new Set();
let currentStatus: SyncStatus = "SYNCED";
let lastError: string | null = null;
let lastSyncedAt: string | undefined = undefined;

export function subscribeSyncState(listener: SyncListener) {
  listeners.add(listener);
  // Emit current state immediately
  getPendingSyncCount().then((count) => {
    listener({
      status: currentStatus,
      pendingCount: count,
      lastSyncedAt,
      error: lastError,
    });
  });
  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners(pendingCount: number) {
  for (const l of listeners) {
    l({
      status: currentStatus,
      pendingCount,
      lastSyncedAt,
      error: lastError,
    });
  }
}

/**
 * Returns or generates a persistent installation ID for this client.
 */
export async function getInstallationId(): Promise<string> {
  if (typeof window === "undefined") return "server-side-instance";

  const db = getLocalDB();
  const meta = await db.metadata.get(INSTALLATION_KEY);
  if (meta && meta.value) {
    return meta.value;
  }

  // Check localStorage fallback
  const stored = localStorage.getItem(INSTALLATION_KEY);
  if (stored) {
    await db.metadata.put({ key: INSTALLATION_KEY, value: stored });
    return stored;
  }

  // Generate new UUID
  const newId = crypto.randomUUID();
  localStorage.setItem(INSTALLATION_KEY, newId);
  await db.metadata.put({ key: INSTALLATION_KEY, value: newId });
  return newId;
}

/**
 * Returns the count of mutations waiting to be pushed to the server.
 */
export async function getPendingSyncCount(): Promise<number> {
  if (typeof window === "undefined") return 0;
  const db = getLocalDB();
  return await db.sync_queue
    .where("status")
    .anyOf(["PENDING", "FAILED", "SYNCING"])
    .count();
}

/**
 * Enqueues a local mutation into the sync queue and triggers background auto-sync.
 */
export async function enqueueMutation(
  entityType: EntityType,
  entityId: string,
  operation: SyncOperationType,
  payload: any,
  localVersion: number = 1
): Promise<SyncQueueItem> {
  const db = getLocalDB();
  const operationId = crypto.randomUUID();

  const item: SyncQueueItem = {
    id: operationId,
    entityType,
    entityId,
    operation,
    payload,
    localVersion,
    status: "PENDING",
    retryCount: 0,
    createdAt: new Date().toISOString(),
  };

  await db.sync_queue.put(item);
  currentStatus = "PENDING";
  const pendingCount = await getPendingSyncCount();
  notifyListeners(pendingCount);

  // Trigger background auto sync if browser is online
  if (typeof navigator !== "undefined" && navigator.onLine) {
    // Non-blocking trigger
    setTimeout(() => {
      syncNow().catch(console.error);
    }, 100);
  }

  return item;
}

/**
 * Core manual or automated sync operation.
 * Performs push of pending queue, then pulls fresh changes from server.
 */
export async function syncNow(): Promise<{ success: boolean; pushed: number; pulled: number; error?: string }> {
  if (typeof window === "undefined") {
    return { success: false, pushed: 0, pulled: 0, error: "Cannot sync on server" };
  }

  const db = getLocalDB();
  const installationId = await getInstallationId();

  currentStatus = "SYNCING";
  lastError = null;
  let pendingCount = await getPendingSyncCount();
  notifyListeners(pendingCount);

  try {
    // 1. Collect pending operations
    const pendingItems = await db.sync_queue
      .where("status")
      .anyOf(["PENDING", "FAILED"])
      .sortBy("createdAt");

    let pushedCount = 0;

    if (pendingItems.length > 0) {
      // Mark as syncing in local DB
      await db.sync_queue
        .where("id")
        .anyOf(pendingItems.map((i) => i.id))
        .modify({ status: "SYNCING" });

      const response = await fetch("/api/sync/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          installationId,
          operations: pendingItems,
        }),
      });

      if (!response.ok) {
        throw new Error(`Sync push gagal (status: ${response.status})`);
      }

      const pushResult = await response.json();

      // Mark successfully processed operations as SYNCED
      const successfulOpIds: string[] = pushResult.successfulIds || pendingItems.map((i) => i.id);
      await db.sync_queue
        .where("id")
        .anyOf(successfulOpIds)
        .modify({ status: "SYNCED" });

      // Clean up old synced records from queue to keep DB compact
      await db.sync_queue
        .where("status")
        .equals("SYNCED")
        .delete();

      pushedCount = successfulOpIds.length;
    }

    // 2. Pull server changes since last version
    const lastVersionMeta = await db.metadata.get(LAST_SYNC_VERSION_KEY);
    const sinceVersion = lastVersionMeta?.value || 0;

    const pullRes = await fetch("/api/sync/pull", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        installationId,
        sinceVersion,
      }),
    });

    let pulledCount = 0;
    if (pullRes.ok) {
      const pullData = await pullRes.json();
      if (pullData.entities) {
        // Reconcile server entities into local Dexie tables
        const { wallets, categories, transactions, transfers, budgets, debts, debtPayments, savingsGoals, savingsContributions } = pullData.entities;

        if (wallets && wallets.length) {
          await db.wallets.bulkPut(wallets);
          pulledCount += wallets.length;
        }
        if (categories && categories.length) {
          await db.categories.bulkPut(categories);
          pulledCount += categories.length;
        }
        if (transactions && transactions.length) {
          await db.transactions.bulkPut(transactions);
          pulledCount += transactions.length;
        }
        if (transfers && transfers.length) {
          await db.transfers.bulkPut(transfers);
          pulledCount += transfers.length;
        }
        if (budgets && budgets.length) {
          await db.budgets.bulkPut(budgets);
          pulledCount += budgets.length;
        }
        if (debts && debts.length) {
          await db.debts.bulkPut(debts);
          pulledCount += debts.length;
        }
        if (debtPayments && debtPayments.length) {
          await db.debt_payments.bulkPut(debtPayments);
          pulledCount += debtPayments.length;
        }
        if (savingsGoals && savingsGoals.length) {
          await db.savings_goals.bulkPut(savingsGoals);
          pulledCount += savingsGoals.length;
        }
        if (savingsContributions && savingsContributions.length) {
          await db.savings_contributions.bulkPut(savingsContributions);
          pulledCount += savingsContributions.length;
        }
      }

      if (pullData.latestVersion) {
        await db.metadata.put({
          key: LAST_SYNC_VERSION_KEY,
          value: pullData.latestVersion,
        });
      }
    }

    currentStatus = "SYNCED";
    lastSyncedAt = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    lastError = null;
    pendingCount = await getPendingSyncCount();
    notifyListeners(pendingCount);

    return { success: true, pushed: pushedCount, pulled: pulledCount };
  } catch (err: any) {
    console.error("Sync error:", err);
    currentStatus = "FAILED";
    lastError = err.message || "Gagal menyambung ke server";

    // Mark syncing items as FAILED with incremented retry count
    const syncingItems = await db.sync_queue.where("status").equals("SYNCING").toArray();
    for (const item of syncingItems) {
      await db.sync_queue.update(item.id, {
        status: "FAILED",
        retryCount: item.retryCount + 1,
        lastError: lastError,
      });
    }

    pendingCount = await getPendingSyncCount();
    notifyListeners(pendingCount);

    return { success: false, pushed: 0, pulled: 0, error: lastError || undefined };
  }
}

/**
 * Initializes automatic background sync listeners.
 */
export function initAutoSync() {
  if (typeof window === "undefined") return;

  // On reconnect to internet
  window.addEventListener("online", () => {
    console.log("[Sync] Connection restored. Triggering auto-sync...");
    syncNow().catch(console.error);
  });

  // When tab returns to focus
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && navigator.onLine) {
      syncNow().catch(console.error);
    }
  });

  // Initial sync check on page mount
  if (navigator.onLine) {
    setTimeout(() => {
      syncNow().catch(console.error);
    }, 1000);
  }
}
