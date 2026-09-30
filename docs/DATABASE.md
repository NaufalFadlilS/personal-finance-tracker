# FINTRACK — DATABASE DOCUMENTATION

**Version:** 1.0  
**Target Engine:** SQLite (Local Dev / Offline Storage) / PostgreSQL (Production)  
**ORM:** Prisma ORM  

---

## 1. Design Principles

1. **Integer Money Representation**: All monetary values (`amount`, `openingBalance`, `targetAmount`, `outstandingAmount`) are stored as whole integer numbers representing Indonesian Rupiah (IDR). Floating-point fields (`float`, `double`) are strictly prohibited to eliminate IEEE 754 precision issues.
2. **UUID Primary Keys**: Client and server records use stable UUID strings as IDs (`@id @default(uuid())`). This ensures client-generated offline records maintain permanent identity across synchronization boundaries without primary key collisions.
3. **Optimistic Versioning**: Every entity includes an integer `version` field (starting at 1) incremented on each mutation to detect stale updates and assist in conflict resolution.
4. **Historical Ledger Integrity**: Categories and Wallets are never destroyed via hard delete if referenced by historical records. A boolean `isDeleted` flag is used for soft deletion and deactivation.
5. **Atomic Transfer Constraint**: Transfers between wallets are stored as a dedicated atomic record (`Transfer`) linking `sourceWalletId` and `destinationWalletId`. This ensures the debit and credit effects are atomically applied together in a single transaction.

---

## 2. Entity Relational Schema

```text
┌─────────────────┐       ┌─────────────────┐
│     Wallet      │       │    Category     │
├─────────────────┤       ├─────────────────┤
│ id (PK UUID)    │       │ id (PK UUID)    │
│ name            │       │ name            │
│ type            │       │ type            │
│ openingBalance  │       │ icon, color     │
│ isActive        │       │ isActive        │
│ isDeleted       │       │ isDeleted       │
│ version         │       │ version         │
└────────┬────────┘       └────────┬────────┘
         │                         │
         ├─────────────────────────┤
         ▼                         ▼
┌───────────────────────────────────────────┐
│                Transaction                │
├───────────────────────────────────────────┤
│ id (PK UUID)                              │
│ walletId (FK -> Wallet.id)                │
│ categoryId (FK -> Category.id, nullable)  │
│ type (INCOME | EXPENSE)                   │
│ amount (Integer IDR)                      │
│ transactionDate (YYYY-MM-DD)              │
│ note (String, nullable)                   │
│ version, isDeleted                        │
└───────────────────────────────────────────┘
```

---

## 3. Entity Definitions

### 3.1 `Wallet`
Represents cash pockets, bank accounts, or e-wallets.
- `id`: String (UUID)
- `installationId`: String (Scopes data to client instance)
- `name`: String
- `type`: Enum (`CASH`, `BANK`, `EWALLET`, `OTHER`)
- `openingBalance`: Integer (Initial capital, not counted as revenue)
- `isActive`: Boolean
- `version`: Integer
- `isDeleted`: Boolean

### 3.2 `Category`
Organizes expenses and income sources.
- `id`: String (UUID)
- `installationId`: String
- `name`: String
- `type`: Enum (`INCOME`, `EXPENSE`)
- `icon`: String (optional icon identifier)
- `color`: String (optional hex color code)
- `isActive`: Boolean
- `version`: Integer
- `isDeleted`: Boolean

### 3.3 `Transaction`
Ledger entry for actual revenue or expenditure.
- `id`: String (UUID)
- `installationId`: String
- `walletId`: String (references `Wallet.id`)
- `categoryId`: String (nullable, references `Category.id`)
- `type`: Enum (`INCOME`, `EXPENSE`)
- `amount`: Integer (Positive IDR)
- `transactionDate`: String (`YYYY-MM-DD`, Asia/Jakarta)
- `note`: String (nullable)
- `version`: Integer
- `isDeleted`: Boolean

### 3.4 `Transfer`
Atomically moves money between two wallets without altering total net worth.
- `id`: String (UUID)
- `installationId`: String
- `sourceWalletId`: String (Debited wallet)
- `destinationWalletId`: String (Credited wallet)
- `amount`: Integer (Positive IDR)
- `transferDate`: String (`YYYY-MM-DD`)
- `note`: String (nullable)
- `version`: Integer
- `isDeleted`: Boolean

### 3.5 `Budget`
Monthly category spending limits.
- `id`: String (UUID)
- `installationId`: String
- `categoryId`: String
- `month`: Integer (1–12)
- `year`: Integer (e.g. 2026)
- `amount`: Integer (Positive limit)
- `version`: Integer
- `isDeleted`: Boolean
- **Constraint**: Unique on `(installationId, categoryId, month, year)`

### 3.6 `DebtReceivable`
Records of liabilities (Debt) and claims (Receivable).
- `id`: String (UUID)
- `type`: Enum (`DEBT`, `RECEIVABLE`)
- `personName`: String
- `description`: String (nullable)
- `originalAmount`: Integer
- `outstandingAmount`: Integer
- `dueDate`: String (`YYYY-MM-DD`, nullable)
- `status`: Enum (`OPEN`, `PARTIAL`, `PAID`, `CANCELLED`)
- `version`: Integer
- `isDeleted`: Boolean

### 3.7 `DebtReceivablePayment`
Audit event when a debt or receivable receives payment.
- `id`: String (UUID)
- `itemId`: String (references `DebtReceivable.id`)
- `walletId`: String (affects this wallet's cash balance)
- `amount`: Integer
- `paymentDate`: String (`YYYY-MM-DD`)
- `note`: String (nullable)
- `version`: Integer
- `isDeleted`: Boolean

### 3.8 `SavingsGoal`
Financial milestones and targets.
- `id`: String (UUID)
- `name`: String
- `targetAmount`: Integer
- `currentAmount`: Integer
- `deadline`: String (`YYYY-MM-DD`, nullable)
- `status`: Enum (`ACTIVE`, `COMPLETED`, `PAUSED`, `CANCELLED`)
- `version`: Integer
- `isDeleted`: Boolean

### 3.9 `SavingsGoalContribution`
Event allocating liquid capital into a savings milestone.
- `id`: String (UUID)
- `goalId`: String
- `walletId`: String (Cash source)
- `amount`: Integer
- `contributionDate`: String (`YYYY-MM-DD`)
- `note`: String (nullable)

### 3.10 `SyncOperation`
Server-side idempotency log tracking executed mutations.
- `id`: String (Client `operation_id` UUID)
- `installationId`: String
- `entityType`: String
- `entityId`: String
- `operation`: String (`CREATE`, `UPDATE`, `DELETE`)
- `createdAt`: DateTime
