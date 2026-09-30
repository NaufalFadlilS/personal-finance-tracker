# FINTRACK — IMPLEMENTATION PLAN

**Version:** 1.0  
**Status:** In Progress / Discovery Complete  
**Date:** 2026-09-30  
**Author:** Senior Full-Stack & System Architect  

---

## 1. Requirement Summary

FinTrack is an offline-first, local-first personal financial management application designed for a single user with multiple wallets/accounts. The system guarantees financial correctness and strict ledger auditability.

### Core Capabilities
1. **Multi-Wallet Management**: Support Cash, Bank accounts, E-Wallets, with opening balances and full support for negative balances.
2. **Core Transactions**: Income, Expense, and Transfers. Transfers strictly move money between wallets without counting as income or expense and without altering total asset balance.
3. **Monthly Budgets**: Category-based expense limits per month/year, supporting usage >100% without blocking transactions.
4. **Debt & Receivable (Hutang / Piutang)**: Track liabilities and lendings, partial and full settlements with distinct cash flow events.
5. **Savings Goals**: Track capital targets, milestones, and contributions without misclassifying allocations as general expenses.
6. **Reporting Engine**: Daily, Weekly (strictly Monday–Sunday), Monthly, and Custom Range summaries using Asia/Jakarta (WIB) timezone consistency.
7. **Offline-First & Local Persistence**: Full operational capability when `navigator.onLine === false` using indexed local browser storage (Dexie / IndexedDB).
8. **Robust Sync Engine**: Offline mutation queue, automatic sync upon reconnect/focus, manual sync trigger, idempotency via operation UUIDs, and audit-friendly conflict resolution.
9. **Currency & Precision**: Strictly IDR formatting (e.g. `Rp1.000.000`) and integer-based minor/unit storage to prevent floating-point calculation errors.
10. **PWA & Mobile-First**: Responsive UI with accessible navigation, offline app shell, and architecture ready for future Android packaging.

---

## 2. Architecture Decision

### Architectural Layers
We adopt a clean layered architecture with strict unidirectional dependencies:

```text
Presentation Layer (Next.js App Router, UI Components, React Hooks)
          │
          ▼
Application / Use Cases Layer (TransactionUseCase, WalletUseCase, SyncUseCase, ReportUseCase)
          │
          ▼
Domain Layer (Entities, Value Objects, Financial Invariants, Business Calculations)
          │
          ▼
Infrastructure Layer (Dexie IndexedDB Repositories, HTTP Sync Client, PWA Service Worker)
          │
          ▼
Server Backend Layer (Next.js Route Handlers, Database Engine, Idempotent Sync Processor)
```

### Key Decisions
1. **Frontend**: Next.js 15 (React 19 / TypeScript / Tailwind CSS) with Lucide React icons for a polished, modern, dark/light capable aesthetic.
2. **Local Storage**: IndexedDB via Dexie.js for high-performance indexed queries and offline transactional consistency.
3. **Server Backend & Database**: Next.js Route Handlers with Prisma ORM / SQLite for local instant zero-dependency execution and effortless migration to PostgreSQL in production environments.
4. **Financial Arithmetic**: Integer representation in Rupiah (IDR has no active subunits in everyday transactions, ensuring zero fractional float drift).
5. **Sync Protocol**: Push-Pull queue with client-generated UUIDs (`operation_id`, `id`) and server revision numbers (`version`).

---

## 3. Domain Model & Invariants

### Entities
- **Wallet**: `id`, `name`, `type` (CASH, BANK, EWALLET, OTHER), `opening_balance`, `is_active`, `created_at`, `updated_at`, `version`.
- **Category**: `id`, `name`, `type` (INCOME, EXPENSE), `icon`, `color`, `is_active`, `created_at`, `updated_at`, `version`.
- **Transaction**: `id`, `wallet_id`, `category_id`, `type` (INCOME, EXPENSE), `amount`, `transaction_date`, `note`, `created_at`, `updated_at`, `version`.
- **Transfer**: `id`, `source_wallet_id`, `destination_wallet_id`, `amount`, `transfer_date`, `note`, `created_at`, `updated_at`, `version`.
- **Budget**: `id`, `category_id`, `month`, `year`, `amount`, `created_at`, `updated_at`, `version`.
- **DebtReceivable**: `id`, `type` (DEBT, RECEIVABLE), `person_name`, `description`, `original_amount`, `outstanding_amount`, `due_date`, `status` (OPEN, PARTIAL, PAID, CANCELLED), `created_at`, `updated_at`, `version`.
- **DebtReceivablePayment**: `id`, `item_id`, `wallet_id`, `amount`, `payment_date`, `note`, `created_at`, `updated_at`, `version`.
- **SavingsGoal**: `id`, `name`, `target_amount`, `current_amount`, `deadline`, `status` (ACTIVE, COMPLETED, PAUSED, CANCELLED), `created_at`, `updated_at`, `version`.
- **SavingsGoalContribution**: `id`, `goal_id`, `wallet_id`, `amount`, `contribution_date`, `note`, `created_at`, `updated_at`, `version`.
- **SyncQueueItem**: `id`, `entity_type`, `entity_id`, `operation` (CREATE, UPDATE, DELETE), `payload`, `local_version`, `status` (PENDING, SYNCING, SYNCED, FAILED, CONFLICT), `retry_count`, `last_error`, `created_at`.

### Core Financial Invariants
1. **Invariant A**: Wallet Balance = `opening_balance` + `SUM(incomes)` - `SUM(expenses)` - `SUM(transfers_out)` + `SUM(transfers_in)` - `SUM(savings_contributions)` ± `debt_settlements`.
2. **Invariant B (Conservation of Assets)**: Total Assets = `SUM(all wallet balances)`. Transfers do NOT change Total Assets.
3. **Invariant C (Transfer Isolation)**: Transfers are completely excluded from Income, Expense, and Net Cash Flow calculations.
4. **Invariant D (Idempotency)**: Re-executing an operation with the same `operation_id` yields identical state without duplicate balance shifts.
5. **Invariant E (Negative Balance Legality)**: Balances < 0 are valid and represent overdraft / liabilities.

---

## 4. Implementation Phases

- **Phase 0 — Discovery**: Inspect repository, read full PRD, write Implementation Plan & Architecture documents.
- **Phase 1 — Foundation**: Setup project with Next.js, TypeScript, Tailwind CSS, linting, formatting, core folder structure.
- **Phase 2 — Database & Domain Model**: Prisma/SQLite schema with migrations, relational constraints, UUIDs, and indices.
- **Phase 3 — Financial Domain Engine**: Pure TypeScript domain services for balances, reports, budgets, debt calculations, with 100% unit test coverage.
- **Phase 4 — Offline-First & Sync Engine**: IndexedDB (Dexie) integration, Sync Queue, push/pull endpoints, retry, conflict resolution, offline UI indicators.
- **Phase 5 — Wallet Module**: Full CRUD for wallets, opening balance handling, active toggle, wallet transaction history.
- **Phase 6 — Transactions & Transfers**: Income, Expense, atomic Transfer flows, date/category filters, search, validation.
- **Phase 7 — Budgeting**: Monthly category budget creation, real-time spent calculation, over-budget indicators.
- **Phase 8 — Debt & Receivable**: Tracking lendings and borrowings, partial payment ledger events, settlement progress.
- **Phase 9 — Savings Goals**: Target tracking, contribution ledger linkages, visual milestone progress.
- **Phase 10 — Reporting**: Daily, Weekly (Mon-Sun), Monthly, Custom date range aggregations with category breakdowns.
- **Phase 11 — Dashboard**: Financial health summary, asset breakdown, cash flow chart, recent transactions, quick actions.
- **Phase 12 — UI/UX Polish & PWA**: Mobile-first touch-friendly design, offline app shell, service worker, manifest, currency formatters.
- **Phase 13 — Testing & Verification**: Unit tests, integration tests, E2E test flows, data integrity conservation test.
- **Phase 14 — Documentation**: Full `/docs` suite (`ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `SYNC.md`, `FINANCIAL_RULES.md`, `TESTING.md`, `README.md`).

---

## 5. Technical Risks & Mitigation

| Risk | Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **Float arithmetic inaccuracies** | High (Financial corruption) | Store all money values in integer units (whole Rupiahs). |
| **Sync duplication on network retry** | Critical (Duplicate charges) | Enforce unique client-generated `operation_id` logged in idempotency table. |
| **Timezone date shifts (UTC vs WIB)** | Medium (Transactions on wrong day) | Explicit ISO date formatting anchored to `Asia/Jakarta` (WIB) across backend and frontend. |
| **IndexedDB schema evolution** | Medium (Local data loss on updates) | Versioned Dexie migrations with upgrade fallbacks. |
| **Concurrent edits across multiple tabs** | Low-Medium (Overwrites) | Optimistic concurrency control using entity `version` field. |

---

## 6. Assumptions
1. Single-user system without authentication in MVP, keyed by client `installation_id`.
2. Currency is strictly Indonesian Rupiah (IDR).
3. The week begins on Monday and ends on Sunday.
4. SQLite is used for zero-configuration local server persistence, fully ready for PostgreSQL deployment.
