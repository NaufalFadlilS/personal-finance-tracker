# FINTRACK — TESTING STRATEGY & VERIFICATION

**Version:** 1.0  
**Test Framework:** Vitest  

---

## 1. Overview

Because FinTrack is a financial system, automated tests serve as the primary verification layer for mathematical correctness, data invariants, and idempotency guarantees.

---

## 2. Test Suites

### 2.1 Unit Tests (`tests/unit/financial-engine.test.ts`)
Validates pure domain calculation algorithms without database or network overhead:
- **`calculateWalletBalance`**: Verifies `opening_balance + income - expense - transfer_out + transfer_in - savings_contributions ± debt_payments`.
- **`negative balance`**: Verifies that negative balances (e.g. overdraft) calculate and display accurately without throwing errors.
- **`calculateTotalBalance`**: Verifies total assets calculation across all active wallets.
- **`calculateDailySummary`**: Verifies daily income, expense, and net cash flow calculations, strictly verifying transfers are excluded from net cash.
- **`calculateWeeklySummary`**: Verifies standard Monday-to-Sunday grouping, ensuring transactions outside the week interval are not included.
- **`calculateMonthlySummary`**: Verifies month-to-date income/expense and previous-month delta calculations.
- **`calculateBudgetUsage`**: Verifies spent against limits, percentage calculations, and handling over-budget conditions (>100%).
- **`calculateDebtSummary`**: Verifies outstanding calculation when partial payments occur.
- **`calculateSavingsGoalProgress`**: Verifies progress percentages and milestone completion detection.

### 2.2 Integration Tests (`tests/integration/sync-and-transfer.test.ts`)
Validates database mutations and sync protocol guarantees:
- **Transfer Atomicity**: Confirms transfers are committed inside transactional boundaries.
- **Sync Idempotency**: Tests that sending identical `operation_id` multiple times does not produce duplicate transactions or balance alterations.

### 2.3 Financial Data Integrity & Asset Conservation (`tests/integration/data-integrity.test.ts`)
Direct verification of **PHASE 15 Data Integrity**:
$$\text{Total Balance Before Transfer} \equiv \text{Total Balance After Transfer}$$
Ensures that transferring funds between wallets (single transfer or chained transfers) produces zero leak and zero duplication of user net assets.

---

## 3. Running the Test Suite

Execute all tests:
```bash
npm test
```

Execute tests in watch mode during development:
```bash
npm run test:watch
```
