# FINTRACK — ARCHITECTURE DESIGN

**Version:** 1.0  
**Target:** Production-Grade Personal Finance Application  
**Primary Platform:** Web / PWA (Future Android Packaging)  

---

## 1. Architectural Principles

FinTrack follows a **Clean Domain-Driven Layered Architecture** with an **Offline-First / Local-First** paradigm.

```text
┌─────────────────────────────────────────────────────────────┐
│                 PRESENTATION LAYER (UI)                     │
│  - Next.js 15 App Router (Pages, Layouts, Mobile Nav)      │
│  - React Components (Cards, Forms, Dialogs, Charts)        │
│  - Custom React Hooks (useWallets, useTransactions, etc.)   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                APPLICATION / USE CASES LAYER                │
│  - TransactionUseCases (Create, Update, Delete)             │
│  - TransferUseCases (Atomic balance shift)                  │
│  - ReportUseCases (Daily, Weekly Mon-Sun, Monthly)          │
│  - SyncEngineUseCases (Enqueue, Push, Pull, Conflict)       │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                        DOMAIN LAYER                         │
│  - Pure financial calculation algorithms                   │
│  - Financial Invariants & Conservation rules                │
│  - Entities & Value Objects (Money, Currency, DateRange)    │
│  - Validation schemas (Zod)                                │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                     │
│  - Local Database (Dexie / IndexedDB with full indexes)     │
│  - Client Sync Queue & Network Status Listener             │
│  - HTTP API Sync Client                                     │
│  - Service Worker (Offline App Shell, Manifest)             │
└──────────────────────────────┬──────────────────────────────┘
                               │ (Over Network / Sync API)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    SERVER BACKEND LAYER                     │
│  - Next.js Route Handlers (/api/wallets, /api/sync, etc.)   │
│  - Idempotency & Conflict Resolution Service                │
│  - Relational Database (Prisma ORM + SQLite / PostgreSQL)   │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack Selection & Rationale

| Layer | Technology | Decision Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (React 19, App Router) | Fast SSR/SSG for app shell, unified API route handlers, top-tier TypeScript integration. |
| **Language** | TypeScript (Strict Mode) | Strong typing prevents runtime anomalies, critical for financial data integrity. |
| **Styling** | Tailwind CSS + CSS Variables | High performance, rapid component styling, clean responsive mobile-first utilities. |
| **Local Storage** | Dexie.js (IndexedDB) | Standard browser indexed storage capable of holding thousands of records offline with index lookups. |
| **Server Database** | Prisma ORM with SQLite / Postgres | High reliability, type-safe queries, migration management, easy local dev with zero Docker dependency, seamless production switch. |
| **Validation** | Zod | Single source of truth for schema validation shared between client and server. |
| **Testing** | Vitest / Jest | High-speed unit and integration testing of domain engines and data invariants. |

---

## 3. Data Flow & Local-First Lifecycle

When an action occurs (e.g. creating an expense):
1. **User Action**: User submits the transaction form.
2. **Local Validation**: Zod schema validates parameters on the client.
3. **Optimistic Local Mutation**:
   - Transaction is written to IndexedDB with a client-generated UUID.
   - Associated wallet balance is recalculated locally.
   - UI reflects the change immediately with a `pending_sync` badge.
4. **Enqueue Mutation**:
   - A `SyncQueueItem` is generated with a unique `operation_id`.
5. **Background Sync**:
   - If online, the Sync Engine pushes the batch to `/api/sync/push`.
   - The server validates the operation, records it idempotently, and commits inside an atomic transaction.
   - Server responds with success and updated version number.
   - Client marks the item as `synced`.

---

## 4. Financial Invariants Enforcement

1. **Integer Minor Unit Discipline**: All monetary amounts are recorded in integers (whole IDR), preventing IEEE 754 floating-point errors (e.g., `0.1 + 0.2 !== 0.3`).
2. **Double-Entry Transfer Atomicity**: A transfer creates a single atomic transfer record that simultaneously debits the source wallet and credits the destination wallet.
3. **No Presentation Calculation**: React components never perform raw balance additions or reductions. All numbers are computed via central pure functions in `@/lib/finance/engine`.
4. **Idempotent Retries**: If network cuts during a sync push, subsequent retries resend the same `operation_id`, allowing the server to acknowledge without duplicating the record.

---

## 5. Security & Isolation

- **Client Scoping**: Every client generates a persistent `installation_id`. Sync requests are scoped to this installation ID.
- **Input Sanitization**: All incoming inputs on API endpoints are validated with Zod, stripping malicious scripts and enforcing valid positive amounts.
- **SQL Injection Prevention**: Prisma ORM executes parameterized queries under the hood.
