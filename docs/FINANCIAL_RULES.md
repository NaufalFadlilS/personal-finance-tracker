# FINTRACK — FINANCIAL RULES & ACCOUNTING SEMANTICS

**Version:** 1.0  
**Currency:** Indonesian Rupiah (IDR)  
**Standard Week:** Monday — Sunday  

---

## 1. Core Financial Rules

### Rule 1 — Raw Positive Monetary Units
All monetary amounts are persisted as positive whole integers (`amount > 0`). Directionality is governed exclusively by entity type (`INCOME`, `EXPENSE`). Under no circumstances is an expense stored as `-25000` in the amount column.

### Rule 2 — Income Semantics
```text
wallet_balance = wallet_balance + income_amount
```
Increases liquidity of the target wallet. Adds to gross income for the transaction date and period.

### Rule 3 — Expense Semantics
```text
wallet_balance = wallet_balance - expense_amount
```
Reduces liquidity of the target wallet. Adds to gross expenditure for the transaction date and period.

### Rule 4 — Transfer Semantics & Conservation of Assets
```text
source_wallet_balance      = source_wallet_balance - amount
destination_wallet_balance = destination_wallet_balance + amount
```
- **Invariant:** `Total Assets Before Transfer === Total Assets After Transfer`.
- Transfers are **strictly excluded** from Income, Expense, and Net Cash Flow statistics.
- Transfers require `sourceWalletId !== destinationWalletId`.

### Rule 5 — Opening Balance Neutrality
The opening balance of a wallet establishes its starting ledger baseline. It is **never** counted as revenue or income for any calendar period.

### Rule 6 — Negative Balance Legality
Negative balances (`wallet_balance < 0`) are valid and permitted. They represent real-world credit limits, overdrafts, or temporarily un-reconciled physical cash expenses. System validation never rejects a transaction because it results in a negative balance.

### Rule 7 — Reversal on Deletion
Deleting a transaction or transfer reverses its mathematical effect across wallet balances, reports, and budget usage.

### Rule 8 — Historical Ledger Integrity
Categories and wallets cannot be deleted destructively if transactions reference them. Renaming a category does not alter historical transaction amounts or dates.

---

## 2. Debt & Receivable Semantics

FinTrack distinguishes between liability records and actual cash movement:
- **Piutang (Receivable)**: Money lent to someone else.
  - Payment received: Borrower repays user $\rightarrow$ `outstanding -= amount`, `wallet += amount`.
- **Hutang (Debt)**: Money borrowed from someone else.
  - Payment made: User pays lender $\rightarrow$ `outstanding -= amount`, `wallet -= amount`.
- Outstanding balance is dynamically computed as:
  $$\text{Outstanding} = \max(0, \text{Original Amount} - \sum \text{Payments})$$
- Status transitions:
  - $\text{Outstanding} = \text{Original} \rightarrow \text{OPEN}$
  - $0 < \text{Outstanding} < \text{Original} \rightarrow \text{PARTIAL}$
  - $\text{Outstanding} = 0 \rightarrow \text{PAID}$

---

## 3. Savings Goals Semantics

A savings goal is an asset allocation milestone, **not** an expense.
- Making a contribution transfers cash from an everyday wallet into the allocated savings reserve:
  $$\text{Goal Current Amount} = \sum \text{Contributions}$$
  $$\text{Wallet Balance} = \text{Wallet Balance} - \text{Contribution Amount}$$
- This allocation does not distort monthly spending reports.
