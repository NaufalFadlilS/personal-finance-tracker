# FINTRACK — OFFLINE-FIRST & SYNC SPECIFICATION

**Version:** 1.0  
**Status:** Implemented & Verified  

---

## 1. Offline-First Architectural Philosophy

In FinTrack, **offline is not an error state**—it is a standard operating mode. Users must be able to record expenses, transfer funds between wallets, and review balances anywhere, regardless of internet connectivity.

The user interface binds directly to the local IndexedDB database (via Dexie.js). When a user performs an action:
1. The mutation is immediately applied locally.
2. Computed balances update instantly in the UI.
3. The mutation is saved into a local `sync_queue` table with status `PENDING`.
4. If online, a background sync cycle pushes the queued mutation to the server.

---

## 2. Sync Queue Data Structure

Every local change creates a persistent record in IndexedDB:

```typescript
export interface SyncQueueItem {
  id: string;               // Unique client-generated operation_id (UUID)
  entityType: EntityType;   // "wallet" | "category" | "transaction" | "transfer" | ...
  entityId: string;         // Target entity ID
  operation: "CREATE" | "UPDATE" | "DELETE";
  payload: any;             // The serialized entity attributes
  localVersion: number;     // Entity revision number at time of mutation
  status: "PENDING" | "SYNCING" | "SYNCED" | "FAILED" | "CONFLICT";
  retryCount: number;       // Number of failed synchronization attempts
  lastError?: string;       // Human-readable error message if failed
  createdAt: string;        // ISO 8601 creation timestamp
}
```

---

## 3. Synchronization Flow

```text
┌──────────────────────┐
│     User Action      │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Write to IndexedDB   │ ◄── Optimistic UI update
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Enqueue Sync Mutation│ ◄── operation_id: UUID
└──────────┬───────────┘
           │
     (Network Check)
     ┌─────┴─────┐
     ▼           ▼
  [Online]   [Offline]
     │           │
     │           └── Stored in queue; UI shows "N perubahan pending"
     ▼
┌──────────────────────┐
│  POST /api/sync/push │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Server Idempotency   │ ◄── Has operation_id been seen?
│    Verification      │     - Yes: Return success immediately (No duplicate effect)
└──────────┬───────────┘     - No: Execute within atomic SQL transaction
           │
           ▼
┌──────────────────────┐
│  POST /api/sync/pull │ ◄── Fetch newer revisions from other sources
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ Reconcile Local DB   │ ◄── Update local versions, mark queue items SYNCED
└──────────────────────┘
```

---

## 4. Idempotency Guarantees

Network requests can fail mid-flight after the server has committed the record. If the client retries the request:
- Every sync item carries an immutable `operation_id` (UUID).
- The server checks `prisma.syncOperation.findUnique({ where: { id: op.id } })`.
- If already present, the server acknowledges the operation as processed without re-executing the financial mutation.
- This guarantees **zero duplicate charges or balance shifts** even under erratic network conditions.

---

## 5. Conflict Resolution Strategy

FinTrack prioritizes **No Data Loss**, **Auditability**, and **Consistency**:
1. Financial transactions are inherently append-oriented. Two transactions created on different devices represent two distinct real-world financial events and both must be preserved.
2. Entity updates (such as renaming a wallet or updating budget limits) utilize optimistic versioning.
3. If an update version mismatch occurs, the server responds with the latest canonical record, allowing the client to reconcile without dropping unsaved local changes.

---

## 6. Sync UX Feedback States

The UI header reflects real-time status with clear badges:
- **`● Synced`**: All local changes have been confirmed by the server.
- **`● 3 perubahan pending`**: Local changes are saved and waiting for connection.
- **`● Syncing...`**: Background push/pull is actively communicating with `/api/sync`.
- **`● Sync failed — Retry`**: An issue occurred (e.g. server unreachable); the user can tap "Sync Now" to retry.
