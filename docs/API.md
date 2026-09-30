# FINTRACK — API SPECIFICATION

**Base Path:** `/api`  
**Data Format:** JSON (`application/json`)  
**Standard Response Envelope:**
```json
{
  "success": true,
  "data": { ... }
}
```
**Standard Error Envelope:**
```json
{
  "success": false,
  "error": "Pesan deskripsi error yang user-friendly"
}
```

---

## 1. Wallets API

### `GET /api/wallets`
Retrieves all active wallets for an installation.
- **Query Params:** `installationId` (optional, default: `default-installation`)
- **Response:** `200 OK` with list of `Wallet` objects.

### `POST /api/wallets`
Creates a new wallet.
- **Request Body:**
  ```json
  {
    "name": "BCA Rekening",
    "type": "BANK",
    "openingBalance": 1000000,
    "isActive": true
  }
  ```
- **Response:** `201 Created`

### `PATCH /api/wallets/:id`
Updates wallet details.
- **Response:** `200 OK`

### `DELETE /api/wallets/:id`
Soft-deletes a wallet without damaging transaction history.
- **Response:** `200 OK`

---

## 2. Transactions API

### `GET /api/transactions`
Retrieves filtered transaction history.
- **Query Params:**
  - `walletId`: string (optional)
  - `categoryId`: string (optional)
  - `type`: `INCOME` | `EXPENSE` (optional)
  - `startDate`: `YYYY-MM-DD` (optional)
  - `endDate`: `YYYY-MM-DD` (optional)
  - `search`: string (optional keyword in note)
  - `sortOrder`: `asc` | `desc` (default: `desc`)

### `POST /api/transactions`
Records a new income or expense transaction.
- **Request Body:**
  ```json
  {
    "walletId": "uuid",
    "categoryId": "uuid",
    "type": "EXPENSE",
    "amount": 25000,
    "transactionDate": "2026-09-30",
    "note": "Makan siang"
  }
  ```
- **Response:** `201 Created`

### `PATCH /api/transactions/:id`
Updates an existing transaction.

### `DELETE /api/transactions/:id`
Soft-deletes a transaction, reversing its financial effect on reports and balances.

---

## 3. Transfers API

### `POST /api/transfers`
Executes an atomic transfer between two distinct wallets.
- **Request Body:**
  ```json
  {
    "sourceWalletId": "uuid-bca",
    "destinationWalletId": "uuid-dana",
    "amount": 500000,
    "transferDate": "2026-09-30",
    "note": "Top up e-wallet"
  }
  ```
- **Validation:**
  - `sourceWalletId !== destinationWalletId`
  - `amount > 0`
  - Both wallets must exist and be active.
- **Response:** `201 Created`

---

## 4. Budgets API

### `GET /api/budgets`
- **Query Params:** `month` (1–12), `year` (e.g. 2026)

### `POST /api/budgets`
Upserts a monthly category budget limit.
- **Request Body:**
  ```json
  {
    "categoryId": "uuid-food",
    "month": 9,
    "year": 2026,
    "amount": 1000000
  }
  ```

---

## 5. Debt & Receivables API

### `GET /api/debts-receivables`
Returns items and their historical payments.

### `POST /api/debts-receivables`
Creates a debt or receivable.
- **Request Body:**
  ```json
  {
    "type": "RECEIVABLE",
    "personName": "Budi",
    "originalAmount": 500000,
    "dueDate": "2026-10-15",
    "description": "Pinjaman modal"
  }
  ```

### `POST /api/debts-receivables/:id/payments`
Records partial or full settlement payment.
- **Request Body:**
  ```json
  {
    "walletId": "uuid-bca",
    "amount": 200000,
    "paymentDate": "2026-09-30",
    "note": "Cicilan 1"
  }
  ```

---

## 6. Savings Goals API

### `GET /api/savings-goals`
Returns all active financial milestones.

### `POST /api/savings-goals`
Creates a target savings goal.
- **Request Body:**
  ```json
  {
    "name": "Beli Laptop",
    "targetAmount": 10000000,
    "deadline": "2026-12-31"
  }
  ```

### `POST /api/savings-goals/:id/contributions`
Allocates liquid capital from a wallet into the goal.
- **Request Body:**
  ```json
  {
    "walletId": "uuid-bca",
    "amount": 1500000,
    "contributionDate": "2026-09-30",
    "note": "Sisihan bonus"
  }
  ```

---

## 7. Reports API

- `GET /api/reports/daily?date=YYYY-MM-DD`
- `GET /api/reports/weekly?date=YYYY-MM-DD` (Returns Monday–Sunday interval)
- `GET /api/reports/monthly?month=MM&year=YYYY`
- `GET /api/reports/custom?start=YYYY-MM-DD&end=YYYY-MM-DD`

---

## 8. Sync Engine API

### `POST /api/sync/push`
Batch-processes queued client mutations. Enforces idempotency via `SyncOperation` lookup.
- **Request Body:**
  ```json
  {
    "installationId": "uuid",
    "operations": [
      {
        "id": "op-uuid-1",
        "entityType": "transaction",
        "entityId": "tx-uuid-1",
        "operation": "CREATE",
        "payload": { ... },
        "localVersion": 1
      }
    ]
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "processedCount": 1,
    "successfulIds": ["op-uuid-1"]
  }
  ```

### `POST /api/sync/pull`
Fetches changes made since the client's last synchronized revision.
- **Request Body:**
  ```json
  {
    "installationId": "uuid",
    "sinceVersion": 5
  }
  ```
- **Response:** Returns updated entities and `latestVersion`.
