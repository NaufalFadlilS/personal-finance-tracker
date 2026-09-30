# PRD — FinTrack
## Personal Finance Management App — Offline-First

**Version:** 1.0
**Status:** Ready for implementation planning
**Target:** Production-oriented personal finance app
**Primary platform:** Web/PWA
**Future platform:** Android
**Currency:** IDR
**Week definition:** Monday–Sunday
**Authentication:** Not required in MVP
**Offline mode:** Required
**Sync:** Automatic + manual

---

## 1. Product Summary

FinTrack adalah aplikasi manajemen keuangan pribadi yang membantu pengguna mencatat, mengelola, dan menganalisis arus uang masuk dan keluar dari level harian, mingguan, hingga bulanan.

Aplikasi menggunakan pendekatan **offline-first**. Pengguna tetap dapat membaca data dan membuat perubahan ketika tidak ada koneksi internet. Data lokal menjadi sumber interaksi utama di perangkat, sementara perubahan akan disinkronkan ke server ketika koneksi tersedia. Pengguna juga dapat memicu sinkronisasi manual.

Aplikasi mendukung:

- Multiple wallet/account.
- Pemasukan.
- Pengeluaran.
- Transfer antar-wallet.
- Budget bulanan.
- Hutang/piutang.
- Target tabungan.
- Laporan harian, mingguan, bulanan, dan custom.
- Grafik dan ringkasan.
- Saldo negatif.
- Sinkronisasi otomatis dan manual.
- Future Android packaging dari fondasi web/PWA.

---

# 2. Product Vision

Menyediakan satu tempat yang cepat dan sederhana untuk mengetahui:

> Uang saya sekarang berapa, tersimpan di mana, bergerak ke mana, dan bagaimana pola keuangan saya dari waktu ke waktu.

Aplikasi harus terasa seperti buku kas digital yang cepat, tetapi memiliki struktur data yang cukup kuat untuk berkembang menjadi aplikasi mobile penuh.

---

# 3. Target User

## Primary User

Satu pengguna individu yang ingin mengelola keuangan pribadi.

Karakteristik penggunaan:

- Sering mencatat transaksi dari HP.
- Tidak selalu memiliki koneksi internet.
- Memiliki lebih dari satu tempat penyimpanan uang.
- Membutuhkan laporan sederhana tetapi akurat.
- Ingin menetapkan batas pengeluaran.
- Ingin memantau hutang/piutang.
- Ingin mencapai target tabungan.

---

# 4. Product Goals

## 4.1 Goals

1. Pengguna dapat mencatat transaksi dalam beberapa detik.
2. Saldo setiap wallet selalu dapat dihitung secara konsisten.
3. Pengguna dapat bekerja ketika offline.
4. Data offline dapat disinkronkan kembali secara aman.
5. Pengguna dapat melihat ringkasan harian, mingguan, dan bulanan.
6. Pengguna dapat mengetahui pengeluaran berdasarkan kategori.
7. Pengguna dapat membuat dan memantau budget.
8. Pengguna dapat melacak hutang dan piutang.
9. Pengguna dapat menetapkan target tabungan.
10. Fondasi teknis dapat dipakai kembali ketika aplikasi dibungkus menjadi Android.

## 4.2 Non-Goals untuk MVP

Fitur berikut tidak menjadi prioritas MVP:

- Multi-user.
- Social features.
- Bank API/open banking.
- Import CSV/Excel.
- Export PDF/Excel.
- Multi-currency.
- Recurring transaction.
- AI financial advisor otomatis.
- Integrasi marketplace atau e-commerce.
- Pembayaran langsung dari aplikasi.

---

# 5. Core Product Principles

## 5.1 Offline-first

Ketika offline, fitur inti tetap berfungsi:

- Membaca saldo.
- Melihat transaksi.
- Menambah transaksi.
- Mengedit transaksi.
- Menghapus transaksi.
- Membuat transfer.
- Mengubah budget.
- Mengelola hutang/piutang.
- Mengelola target tabungan.

## 5.2 Local-first interaction

UI tidak boleh menunggu server untuk menampilkan perubahan yang dibuat pengguna ketika data valid sudah tersedia di perangkat.

Contoh:

1. Pengguna menambah pengeluaran Rp25.000.
2. Transaksi langsung muncul di UI.
3. Saldo wallet langsung berubah secara lokal.
4. Transaksi ditandai `pending_sync`.
5. Ketika koneksi tersedia, sinkronisasi dilakukan.
6. Setelah server mengonfirmasi, status berubah menjadi `synced`.

## 5.3 Financial data integrity

Sistem tidak boleh menghasilkan saldo ganda, transaksi transfer yang menggandakan aset, atau laporan yang berbeda dari ledger transaksi.

## 5.4 Source of truth

Riwayat transaksi/ledger adalah sumber utama perhitungan.

Saldo dan statistik dapat di-cache atau dimaterialisasi untuk performa, tetapi harus dapat direkonstruksi dari data transaksi yang valid.

---

# 6. Core User Flows

## 6.1 Tambah Pemasukan

```text
Dashboard
  -> Tambah Transaksi
  -> Pilih Pemasukan
  -> Pilih Wallet
  -> Masukkan Nominal
  -> Pilih Kategori
  -> Pilih Tanggal
  -> Tambahkan Catatan (opsional)
  -> Simpan
  -> Update lokal
  -> Queue sync
```

## 6.2 Tambah Pengeluaran

```text
Dashboard
  -> Tambah Transaksi
  -> Pilih Pengeluaran
  -> Pilih Wallet
  -> Masukkan Nominal
  -> Pilih Kategori
  -> Pilih Tanggal
  -> Tambahkan Catatan (opsional)
  -> Simpan
  -> Update lokal
  -> Queue sync
```

## 6.3 Transfer Antar-Wallet

```text
Dashboard
  -> Transfer
  -> Pilih Wallet Asal
  -> Pilih Wallet Tujuan
  -> Masukkan Nominal
  -> Pilih Tanggal
  -> Catatan (opsional)
  -> Simpan
  -> Kurangi wallet asal
  -> Tambah wallet tujuan
  -> Queue sync
```

Transfer tidak dihitung sebagai income maupun expense.

## 6.4 Tambah Hutang/Piutang

```text
Hutang/Piutang
  -> Buat Item
  -> Pilih Tipe
  -> Nama Pihak
  -> Nominal
  -> Tanggal
  -> Jatuh Tempo (opsional)
  -> Simpan
```

Pembayaran hutang/piutang akan menghasilkan transaksi finansial sesuai konteksnya.

## 6.5 Buat Target Tabungan

```text
Target Tabungan
  -> Buat Target
  -> Nama Target
  -> Target Nominal
  -> Current Amount / kontribusi awal
  -> Deadline (opsional)
  -> Simpan
```

---

# 7. Functional Requirements

## FR-001 — Wallet Management

Pengguna dapat:

- Melihat semua wallet.
- Menambah wallet.
- Mengubah wallet.
- Menonaktifkan wallet.
- Melihat saldo wallet.
- Melihat riwayat transaksi wallet.
- Membuka detail wallet.

### Wallet fields

- `id`
- `name`
- `type`
- `opening_balance`
- `current_balance`
- `is_active`
- `created_at`
- `updated_at`

### Contoh wallet type

- Cash
- Bank
- E-Wallet
- Other

Type bersifat informasional dan tidak boleh memengaruhi rumus saldo tanpa aturan bisnis eksplisit.

---

## FR-002 — Income

Pengguna dapat membuat pemasukan dengan:

- Wallet.
- Nominal.
- Kategori.
- Tanggal transaksi.
- Catatan opsional.

### Validation

- Nominal > 0.
- Wallet harus valid.
- Kategori harus bertipe income.
- Tanggal harus valid.

---

## FR-003 — Expense

Pengguna dapat membuat pengeluaran dengan:

- Wallet.
- Nominal.
- Kategori.
- Tanggal.
- Catatan opsional.

### Validation

- Nominal > 0.
- Wallet harus valid.
- Kategori harus bertipe expense.
- Saldo negatif diperbolehkan.

---

## FR-004 — Transfer

Pengguna dapat memindahkan uang dari satu wallet ke wallet lain.

### Validation

- Source wallet harus berbeda dengan destination wallet.
- Nominal > 0.
- Kedua wallet harus valid.
- Transfer tidak boleh masuk ke statistik income/expense.

### Effect

```text
source.balance -= amount
destination.balance += amount
```

Total aset seluruh wallet tetap sama.

---

## FR-005 — Transaction History

Halaman transaksi menyediakan:

- Semua transaksi.
- Filter tipe.
- Filter wallet.
- Filter kategori.
- Filter tanggal.
- Search catatan/keterangan.
- Sorting tanggal terbaru/terlama.
- Edit.
- Delete.
- Detail transaksi.

### Suggested display

```text
30 Sep 2026
Makan siang        Food         - Rp25.000
Gaji              Salary       + Rp5.000.000

29 Sep 2026
Transfer ke DANA   Transfer      Rp500.000
```

---

## FR-006 — Daily Report

Pengguna dapat memilih tanggal.

Sistem menampilkan:

- Total income.
- Total expense.
- Total transfer.
- Net cash flow.
- Daftar transaksi.
- Expense by category.

### Formula

```text
income = SUM(income transactions)
expense = SUM(expense transactions)
net_cash_flow = income - expense
```

Transfer tidak masuk ke `net_cash_flow`.

---

## FR-007 — Weekly Report

Minggu menggunakan standar:

```text
Monday -> Sunday
```

Sistem menampilkan:

- Total income.
- Total expense.
- Net cash flow.
- Breakdown per hari.
- Breakdown expense per kategori.

---

## FR-008 — Monthly Report

Sistem menampilkan:

- Income bulan berjalan.
- Expense bulan berjalan.
- Net cash flow.
- Expense per category.
- Income per category.
- Perbandingan dengan bulan sebelumnya.
- Daftar transaksi.

---

## FR-009 — Custom Date Range

Pengguna dapat memilih tanggal mulai dan tanggal akhir.

Sistem harus menangani:

- range satu hari.
- range beberapa hari.
- range lintas bulan.
- range lintas tahun.

---

## FR-010 — Budget

Budget bersifat bulanan.

Pengguna dapat membuat budget berdasarkan kategori expense.

### Budget fields

- `id`
- `category_id`
- `month`
- `year`
- `amount`
- `created_at`
- `updated_at`

### Budget calculations

```text
spent = SUM(expense by category within budget month)
remaining = budget - spent
usage_percentage = spent / budget * 100
```

Budget boleh terlampaui.

Contoh:

```text
Budget = Rp1.000.000
Spent = Rp1.100.000
Usage = 110%
Remaining = -Rp100.000
```

Jangan mencegah transaksi hanya karena budget terlampaui.

---

## FR-011 — Hutang dan Piutang

Sistem memiliki dua jenis:

```text
DEBT       = pengguna berhutang kepada pihak lain
RECEIVABLE = pihak lain berhutang kepada pengguna
```

Pengguna dapat:

- Membuat item.
- Mengubah item.
- Melihat status.
- Mencatat pembayaran sebagian.
- Mencatat pelunasan.
- Melihat outstanding balance.

### Debt/receivable fields

- `id`
- `type`
- `person_name`
- `description`
- `original_amount`
- `outstanding_amount`
- `due_date`
- `status`
- `created_at`
- `updated_at`

### Status

- `OPEN`
- `PARTIAL`
- `PAID`
- `CANCELLED`

### Partial payment

```text
original = Rp1.000.000
payment = Rp300.000
outstanding = Rp700.000
```

Pembayaran harus tercatat sebagai event/transaksi sehingga histori tidak hilang.

---

## FR-012 — Savings Goals

Pengguna dapat membuat target tabungan.

### Fields

- `id`
- `name`
- `target_amount`
- `current_amount`
- `deadline`
- `status`
- `created_at`
- `updated_at`

### Calculations

```text
progress_percentage = current_amount / target_amount * 100
remaining = target_amount - current_amount
```

Target dapat tercapai, kurang, atau melebihi target.

### Recommended behavior

Kontribusi target sebaiknya memiliki histori tersendiri sehingga `current_amount` dapat dihitung dan diaudit.

Jangan hanya menimpa angka saldo target tanpa event/history.

---

## FR-013 — Dashboard

Dashboard wajib menampilkan:

1. Total balance semua wallet.
2. Income hari ini.
3. Expense hari ini.
4. Net hari ini.
5. Income minggu ini.
6. Expense minggu ini.
7. Net minggu ini.
8. Income bulan ini.
9. Expense bulan ini.
10. Wallet summary.
11. Budget summary.
12. Savings goal summary.
13. Hutang/piutang summary.
14. Grafik cash flow.
15. Transaksi terbaru.
16. Sync status.

---

# 8. Dashboard Information Architecture

```text
+------------------------------------------------+
| FinTrack                                       |
|                                                |
| Total Balance                                  |
| Rp 4.500.000                                   |
|                                                |
| [Income]       [Expense]      [Net]            |
| Rp5.000.000    Rp2.250.000    Rp2.750.000     |
|                                                |
| Cash Flow Chart                                |
|                                                |
| Wallets                                        |
| BCA       Rp2.500.000                          |
| DANA      Rp1.250.000                          |
| Cash      Rp500.000                            |
|                                                |
| Budget                                          |
| Food              75%                          |
| Transport         60%                          |
|                                                |
| Savings Goals                                   |
| Laptop            65%                          |
|                                                |
| Latest Transactions                            |
| ...                                            |
+------------------------------------------------+
```

---

# 9. Categories

## Default Income Categories

- Salary
- Freelance
- Bonus
- Sales
- Investment
- Gift
- Other Income

## Default Expense Categories

- Food
- Transportation
- Shopping
- Entertainment
- Education
- Health
- Bills
- Internet
- Housing
- Household
- Other Expense

Pengguna dapat membuat kategori custom.

Kategori yang pernah dipakai tidak dihapus secara destructive. Gunakan soft-delete/deactivation.

---

# 10. Financial Rules

## Rule 1 — Positive Transaction Amount

Semua amount mentah disimpan sebagai angka positif.

```text
amount = 25000
```

Arah transaksi ditentukan oleh tipe.

Jangan menyimpan expense sebagai `-25000` di field amount utama.

## Rule 2 — Income

```text
wallet balance += amount
```

## Rule 3 — Expense

```text
wallet balance -= amount
```

## Rule 4 — Transfer

```text
source -= amount
destination += amount
```

## Rule 5 — Opening Balance

Saldo awal wallet tidak dihitung sebagai income pada periode mana pun.

## Rule 6 — Negative Balance

Saldo negatif diperbolehkan.

Contoh:

```text
BCA = -Rp250.000
```

## Rule 7 — Delete Transaction

Menghapus transaksi harus membatalkan efeknya terhadap saldo dan semua laporan terkait.

## Rule 8 — Edit Transaction

Edit transaksi harus menghasilkan saldo dan laporan yang konsisten dengan nilai terbaru.

## Rule 9 — Transfer Classification

Transfer tidak mengubah total aset dan tidak masuk ke income/expense statistics.

## Rule 10 — Historical Integrity

Perubahan kategori/nama wallet tidak boleh merusak histori transaksi.

---

# 11. Offline-First Architecture

## 11.1 Local Data Store

Gunakan database lokal browser yang terstruktur, bukan hanya `localStorage`.

Recommended:

- IndexedDB.
- Dexie atau library IndexedDB sejenis.

Alasan desain:

- Dapat menyimpan banyak transaksi.
- Query lokal lebih baik.
- Mendukung offline.
- Cocok untuk PWA/mobile wrapper.

## 11.2 Sync Queue

Setiap mutasi lokal harus menghasilkan sync job.

Contoh:

```text
SYNC_QUEUE
-----------
id
entity_type
entity_id
operation
payload
local_version
created_at
retry_count
status
last_error
```

Status minimal:

- `PENDING`
- `SYNCING`
- `SYNCED`
- `FAILED`

## 11.3 Sync Behavior

### Automatic Sync

Ketika:

- aplikasi dibuka.
- koneksi berubah menjadi online.
- browser kembali aktif.
- setelah mutasi lokal selesai.
- interval/background strategy yang aman dipicu.

sistem mencoba sinkronisasi.

### Manual Sync

Pengguna dapat menekan:

```text
Sync Now
```

Sistem melakukan push perubahan lokal lalu pull perubahan server yang belum ada di lokal.

---

# 12. Conflict Strategy

Karena aplikasi single-user, conflict antar akun diminimalkan. Namun perangkat/tab ganda tetap dapat menghasilkan konflik.

Gunakan pendekatan:

1. Setiap record memiliki `updated_at`.
2. Gunakan `version` atau revision number.
3. Mutasi dikirim dengan versi terakhir yang diketahui.
4. Server menolak update stale bila revision tidak cocok.
5. Client mengambil versi terbaru.
6. Konflik di-resolve berdasarkan aturan entity.

Untuk transaksi finansial, **jangan menggunakan blind last-write-wins tanpa validasi**.

### Prinsip penting

Ledger transaction bersifat append-oriented. Edit/delete sebaiknya menghasilkan perubahan yang dapat diaudit.

MVP dapat menggunakan update/delete langsung, tetapi struktur data harus memungkinkan audit/event history di fase berikutnya.

---

# 13. Sync State UX

Dashboard harus selalu memberikan status yang bisa dimengerti pengguna.

Contoh:

```text
● Synced
```

```text
● Waiting to sync (3 changes)
```

```text
● Syncing...
```

```text
● Sync failed — Retry
```

Jangan menampilkan istilah teknis seperti `HTTP 409`, `revision mismatch`, atau `IndexedDB error` sebagai pesan utama pengguna.

Detail teknis hanya tersedia pada diagnostic/debug view.

---

# 14. Technical Architecture Recommendation

Karena backend sebelumnya belum ditentukan, arsitektur yang disarankan untuk kebutuhan ini adalah:

```text
Frontend/Web
    Next.js + TypeScript
          |
          v
      Application API
          |
          v
     PostgreSQL DB

Local-first layer
    IndexedDB/Dexie
          |
      Sync Queue
          |
       Sync API
```

### Recommended stack

#### Frontend

- Next.js
- TypeScript
- React
- Tailwind CSS
- Chart library yang aktif dipelihara
- React Hook Form
- Zod
- TanStack Query bila diperlukan untuk server state
- Dexie untuk local persistence

#### Backend

Pilihan default untuk implementation adalah:

- Next.js Route Handlers / server-side API sebagai backend awal.
- PostgreSQL.
- ORM: Drizzle ORM atau Prisma.

Untuk proyek single-user yang serius tetapi belum membutuhkan service decomposition, satu codebase Next.js + PostgreSQL menjaga kompleksitas tetap rasional.

#### Mobile

Pertahankan UI dan domain logic seportable mungkin sehingga aplikasi web dapat dibungkus menjadi Android menggunakan pendekatan seperti Capacitor pada fase mobile.

---

# 15. Why This Architecture

Kebutuhan utama adalah:

```text
single user
+ multiple wallets
+ transfers
+ offline
+ sync
+ reports
+ future Android
```

Kombinasi tersebut lebih cocok dengan pendekatan **local-first + server synchronization** daripada aplikasi CRUD online biasa.

Tidak perlu microservices pada tahap awal. Microservices akan menambah operational complexity tanpa manfaat yang sebanding untuk satu pengguna.

---

# 16. Data Model

## 16.1 wallets

```text
id: UUID
name: string
type: enum
opening_balance: decimal
is_active: boolean
created_at: datetime
updated_at: datetime
version: integer
```

`current_balance` boleh berupa computed field/cache, tetapi sumber kebenaran tetap berasal dari opening balance + ledger.

## 16.2 categories

```text
id: UUID
name: string
type: enum(INCOME, EXPENSE)
is_active: boolean
created_at: datetime
updated_at: datetime
version: integer
```

## 16.3 transactions

```text
id: UUID
wallet_id: UUID
category_id: UUID nullable
type: enum(INCOME, EXPENSE)
amount: decimal
transaction_date: date
note: string nullable
created_at: datetime
updated_at: datetime
version: integer
```

## 16.4 transfers

```text
id: UUID
source_wallet_id: UUID
destination_wallet_id: UUID
amount: decimal
transfer_date: date
note: string nullable
created_at: datetime
updated_at: datetime
version: integer
```

## 16.5 budgets

```text
id: UUID
category_id: UUID
month: integer
year: integer
amount: decimal
created_at: datetime
updated_at: datetime
version: integer
```

Unique constraint:

```text
(category_id, month, year)
```

## 16.6 debts_receivables

```text
id: UUID
type: enum(DEBT, RECEIVABLE)
person_name: string
description: string nullable
original_amount: decimal
outstanding_amount: decimal
due_date: date nullable
status: enum(OPEN, PARTIAL, PAID, CANCELLED)
created_at: datetime
updated_at: datetime
version: integer
```

## 16.7 debt_receivable_payments

```text
id: UUID
item_id: UUID
wallet_id: UUID
amount: decimal
payment_date: date
note: string nullable
created_at: datetime
updated_at: datetime
version: integer
```

## 16.8 savings_goals

```text
id: UUID
name: string
target_amount: decimal
deadline: date nullable
status: enum(ACTIVE, COMPLETED, PAUSED, CANCELLED)
created_at: datetime
updated_at: datetime
version: integer
```

## 16.9 savings_goal_contributions

```text
id: UUID
goal_id: UUID
wallet_id: UUID
amount: decimal
contribution_date: date
note: string nullable
created_at: datetime
updated_at: datetime
version: integer
```

---

# 17. Database Integrity

Wajib menggunakan:

- UUID untuk entity IDs.
- Decimal/numeric untuk nominal keuangan.
- Foreign keys.
- Check constraints untuk amount > 0.
- Unique constraints untuk budget period/category.
- Transactional database operations untuk transfer.
- Index untuk tanggal transaksi.
- Index untuk wallet/category.

Jangan menggunakan floating-point `float` untuk uang.

---

# 18. Transaction Atomicity

Transfer harus atomic.

Tidak boleh terjadi kondisi:

```text
source - Rp500.000

tapi destination gagal + Rp500.000
```

Gunakan satu database transaction:

```text
BEGIN
  validate source
  validate destination
  create transfer
  apply source effect
  apply destination effect
COMMIT
```

Jika salah satu langkah gagal:

```text
ROLLBACK
```

---

# 19. API Contract — Minimum

API dapat berkembang, tetapi endpoint awal minimal:

```text
GET    /api/wallets
POST   /api/wallets
PATCH  /api/wallets/:id
DELETE /api/wallets/:id

GET    /api/categories
POST   /api/categories
PATCH  /api/categories/:id

GET    /api/transactions
POST   /api/transactions
PATCH  /api/transactions/:id
DELETE /api/transactions/:id

GET    /api/transfers
POST   /api/transfers
PATCH  /api/transfers/:id
DELETE /api/transfers/:id

GET    /api/budgets
POST   /api/budgets
PATCH  /api/budgets/:id
DELETE /api/budgets/:id

GET    /api/debts-receivables
POST   /api/debts-receivables
PATCH  /api/debts-receivables/:id
POST   /api/debts-receivables/:id/payments

GET    /api/savings-goals
POST   /api/savings-goals
PATCH  /api/savings-goals/:id
POST   /api/savings-goals/:id/contributions

POST   /api/sync/push
POST   /api/sync/pull
POST   /api/sync
```

---

# 20. Reporting API

Untuk menghindari query berulang di frontend, sediakan API report.

```text
GET /api/reports/daily?date=YYYY-MM-DD
GET /api/reports/weekly?start=YYYY-MM-DD&end=YYYY-MM-DD
GET /api/reports/monthly?month=MM&year=YYYY
GET /api/reports/custom?start=YYYY-MM-DD&end=YYYY-MM-DD
```

Response harus memiliki struktur stabil.

Contoh:

```json
{
  "period": {
    "start": "2026-09-01",
    "end": "2026-09-30"
  },
  "income": 5000000,
  "expense": 2250000,
  "netCashFlow": 2750000,
  "expenseByCategory": [],
  "incomeByCategory": [],
  "dailyBreakdown": []
}
```

---

# 21. UI/UX Requirements

## Navigation

Desktop:

```text
Dashboard
Transactions
Wallets
Budgets
Reports
Debt & Receivables
Savings Goals
Categories
Settings
```

Mobile:

```text
Home
Transactions
Add
Reports
More
```

Tombol `Add` harus mudah dijangkau.

---

# 22. Add Transaction UX

Form harus meminimalkan friction.

Default:

- tanggal = hari ini.
- tipe = expense jika mayoritas use case pengguna adalah pengeluaran.
- nominal mendapat autofocus pada mobile.
- kategori dapat dipilih cepat.
- wallet terakhir dapat diprioritaskan jika masuk akal.

Namun default tidak boleh mengubah data secara diam-diam.

---

# 23. Currency Formatting

Semua nominal ditampilkan dengan format IDR yang konsisten.

Contoh:

```text
Rp25.000
Rp1.250.000
Rp10.000.000
```

Nilai database tetap berupa decimal/numeric, bukan string format rupiah.

---

# 24. Empty States

Semua halaman harus memiliki empty state yang jelas.

Contoh transaksi kosong:

```text
Belum ada transaksi.
Mulai dengan mencatat pemasukan atau pengeluaran pertama Anda.

[Tambah Transaksi]
```

Empty state tidak boleh terlihat seperti error.

---

# 25. Error Handling

Error harus memiliki dua layer:

## User-facing

Bahasa sederhana:

```text
Transaksi gagal disimpan.
Periksa kembali nominal dan wallet yang dipilih.
```

## Developer diagnostic

Simpan detail:

- error code.
- request ID.
- stack trace pada server log.
- sync job ID.

Jangan menampilkan stack trace kepada user.

---

# 26. Security Requirements

Meskipun login tidak digunakan pada MVP:

- Jangan menyimpan secret di client bundle.
- API harus melakukan validation server-side.
- Jangan percaya amount/type dari client tanpa validasi.
- Gunakan parameterized queries/ORM.
- Cegah duplicate sync request dengan idempotency key.
- Validasi ownership/installation scope setiap entity.
- Gunakan HTTPS untuk production.
- Jangan menyimpan credential atau secret di localStorage.
- Sensitive sync token, bila diperlukan, harus memiliki mekanisme penyimpanan yang tepat.

---

# 27. Anonymous / Single-User Sync Identity

Karena login tidak diwajibkan, implementasi sync membutuhkan identitas aplikasi/perangkat.

Recommended MVP approach:

1. Saat instalasi pertama, buat `installation_id` acak.
2. Server membuat record device/profile yang terkait dengan installation.
3. Client menyimpan identifier lokal secara aman.
4. Sync hanya membaca dan menulis dataset milik installation tersebut.
5. Future account/login migration dapat menautkan data ke user account.

Jangan menggunakan browser fingerprint sebagai primary identity.

---

# 28. Sync Idempotency

Setiap mutation yang akan di-push harus memiliki `operation_id` unik.

Contoh:

```text
operation_id = UUID
```

Jika request yang sama dikirim dua kali akibat retry:

```text
POST push(operation_id=123)
POST push(operation_id=123)
```

server harus menghasilkan satu efek saja.

---

# 29. Performance Requirements

Target UX:

- Navigasi lokal utama terasa instan.
- Menambah transaksi tidak menunggu network.
- Report untuk data normal pengguna harus terbuka dengan cepat.
- UI tidak memblokir interaksi hanya karena sync sedang berjalan.

Query harus memiliki index yang sesuai.

Jangan melakukan full-table scan setiap kali dashboard dibuka apabila dataset sudah besar.

---

# 30. Accessibility

Target minimum:

- Keyboard navigable.
- Label form jelas.
- Fokus terlihat.
- Kontras teks memadai.
- Dialog dapat ditutup dengan keyboard.
- Chart memiliki ringkasan teks.
- Jangan mengandalkan warna sebagai satu-satunya penanda income/expense.

Contoh:

```text
+ Rp500.000
Pemasukan
```

bukan hanya warna hijau tanpa label.

---

# 31. Responsive Requirements

Breakpoints harus mendukung:

- mobile.
- tablet.
- desktop.

Prioritas:

```text
Mobile transaction entry
Mobile dashboard
Desktop reports
```

Semua fitur core harus tetap usable pada layar kecil.

---

# 32. PWA Requirements

Web app sebaiknya dapat di-install sebagai PWA.

Minimum:

- manifest.
- service worker.
- offline shell.
- cached assets.
- IndexedDB data.
- online/offline indicator.

PWA bukan pengganti database lokal; service worker dan IndexedDB memiliki tanggung jawab berbeda.

---

# 33. Observability

Production build sebaiknya memiliki:

- structured server logging.
- sync failure logging.
- API latency measurement.
- client error tracking.
- mutation audit identifiers.

Namun jangan mengirim isi catatan ke layanan pihak ketiga tanpa kebutuhan yang jelas.

---

# 34. Analytics

Analytics produk bersifat opsional dan tidak wajib pada MVP.

Jika ditambahkan, prioritaskan event anonim/non-sensitive seperti:

- app_opened.
- transaction_created.
- report_viewed.
- sync_started.
- sync_failed.

Jangan mengirim nominal transaksi atau catatan ke analytics secara default.

---

# 35. Acceptance Criteria — MVP

## Dashboard

- [ ] Menampilkan total saldo semua wallet.
- [ ] Menampilkan income hari ini.
- [ ] Menampilkan expense hari ini.
- [ ] Menampilkan income bulan ini.
- [ ] Menampilkan expense bulan ini.
- [ ] Menampilkan wallet balances.
- [ ] Menampilkan budget status.
- [ ] Menampilkan sync status.

## Transactions

- [ ] Create income.
- [ ] Create expense.
- [ ] Read transactions.
- [ ] Edit transaction.
- [ ] Delete transaction.
- [ ] Filter by date.
- [ ] Filter by wallet.
- [ ] Filter by category.
- [ ] Search notes.

## Wallets

- [ ] Create wallet.
- [ ] Edit wallet.
- [ ] Deactivate wallet.
- [ ] Opening balance.
- [ ] Negative balance supported.

## Transfers

- [ ] Create transfer.
- [ ] Source decreases.
- [ ] Destination increases.
- [ ] Total assets unchanged.
- [ ] Transfer excluded from income/expense.
- [ ] Transfer operation atomic.

## Budgets

- [ ] Create monthly budget.
- [ ] Read usage.
- [ ] Calculate remaining.
- [ ] Support >100% usage.
- [ ] Budget filtering by month.

## Reports

- [ ] Daily report.
- [ ] Weekly report Monday–Sunday.
- [ ] Monthly report.
- [ ] Custom date range.
- [ ] Expense category breakdown.
- [ ] Income category breakdown.

## Debt/Receivables

- [ ] Create debt.
- [ ] Create receivable.
- [ ] Partial payment.
- [ ] Full payment.
- [ ] Outstanding calculation.
- [ ] Status tracking.

## Savings Goals

- [ ] Create goal.
- [ ] Contribution.
- [ ] Progress calculation.
- [ ] Remaining calculation.
- [ ] Completion status.

## Offline

- [ ] App shell works offline.
- [ ] Existing data readable offline.
- [ ] Transaction can be created offline.
- [ ] Transfer can be created offline.
- [ ] Local balances update offline.
- [ ] Pending changes visible.
- [ ] Auto sync works after reconnect.
- [ ] Manual sync works.
- [ ] Failed sync can retry.
- [ ] Duplicate sync requests are idempotent.

---

# 36. Definition of Done

Sebuah fitur dianggap selesai jika:

1. UI selesai.
2. Validation client selesai.
3. Validation server selesai.
4. Database migration tersedia.
5. Offline behavior ditentukan.
6. Sync behavior ditentukan.
7. Loading state tersedia.
8. Error state tersedia.
9. Empty state tersedia.
10. Responsive pada mobile dan desktop.
11. Test utama tersedia.
12. Tidak merusak laporan atau saldo yang sudah ada.

---

# 37. Testing Strategy

## Unit Test

Wajib untuk:

- saldo income.
- saldo expense.
- saldo transfer.
- budget calculation.
- debt outstanding.
- savings progress.
- weekly date range.

## Integration Test

Wajib untuk:

- create transaction -> balance update.
- transfer -> two wallet update.
- delete transaction -> reverse financial effect.
- sync push -> server persistence.
- sync retry -> no duplicate mutation.

## E2E Test

Minimum flow:

```text
open app
-> create wallet
-> set opening balance
-> create income
-> create expense
-> transfer
-> create budget
-> open report
-> go offline
-> create expense
-> go online
-> sync
-> verify data
```

---

# 38. Edge Cases

Sistem harus diuji terhadap:

1. Transfer ke wallet yang sama.
2. Amount sangat besar.
3. Amount desimal bila sistem mengizinkan pecahan rupiah internal.
4. Delete wallet yang masih memiliki transaksi.
5. Delete category yang sudah dipakai transaksi.
6. Offline selama beberapa hari.
7. Network putus saat sync.
8. Sync request dikirim dua kali.
9. Dua tab mengedit data bersamaan.
10. Perubahan tanggal ke bulan berbeda.
11. Budget melewati 100%.
12. Saldo wallet menjadi negatif.
13. Hutang dibayar lebih besar daripada outstanding.
14. Target tabungan terlampaui.
15. Tahun berganti.
16. Leap year.
17. Timezone berubah pada perangkat.
18. Refresh saat masih ada sync queue.

---

# 39. Debt/Receivable Financial Semantics

Sistem harus membedakan antara:

- penciptaan hutang/piutang sebagai record bisnis.
- arus kas aktual.
- pembayaran hutang/piutang.

Jangan otomatis mengubah semua pembuatan hutang menjadi expense atau income tanpa konteks.

Contoh:

Jika pengguna meminjamkan Rp500.000 kepada teman:

- cash wallet berkurang Rp500.000.
- receivable bertambah Rp500.000.
- total net worth dapat tetap berubah menurut definisi aset bersih yang digunakan.

Implementasi MVP harus menetapkan accounting semantics ini secara eksplisit sebelum coding modul pembayaran hutang/piutang.

---

# 40. Savings Goal Semantics

Target tabungan bukan wallet baru secara otomatis.

Default MVP:

- Target menyimpan tujuan dan progress.
- Kontribusi dapat dikaitkan dengan wallet.
- Kontribusi adalah pencatatan alokasi, bukan expense biasa.

Jangan mengurangi total cash hanya karena pengguna menetapkan target.

Jika pada fase lanjutan target mempunyai wallet khusus, model dapat diubah menjadi goal-backed wallet.

---

# 41. Recommended MVP Scope

## Phase 1 — Foundation

- Project setup.
- Design system.
- Database.
- Local IndexedDB.
- Wallet.
- Categories.
- Transactions.
- Basic dashboard.

## Phase 2 — Money Movement

- Transfer.
- Atomic transaction.
- Sync queue.
- Push/pull sync.
- Offline indicators.

## Phase 3 — Planning

- Budget.
- Savings goals.
- Debt/receivables.

## Phase 4 — Reporting

- Daily.
- Weekly.
- Monthly.
- Custom range.
- Charts.

## Phase 5 — Hardening

- Conflict resolution.
- Auditability.
- Error tracking.
- Performance optimization.
- PWA polishing.
- Android packaging readiness.

---

# 42. Suggested Project Structure

```text
fintrack/
├── app/
│   ├── dashboard/
│   ├── transactions/
│   ├── wallets/
│   ├── budgets/
│   ├── reports/
│   ├── debts/
│   ├── savings-goals/
│   ├── categories/
│   └── settings/
│
├── components/
│   ├── ui/
│   ├── dashboard/
│   ├── transactions/
│   ├── wallets/
│   ├── reports/
│   ├── budgets/
│   ├── debts/
│   └── savings-goals/
│
├── lib/
│   ├── db/
│   ├── sync/
│   ├── finance/
│   ├── validation/
│   ├── formatting/
│   └── dates/
│
├── server/
│   ├── repositories/
│   ├── services/
│   ├── sync/
│   └── reports/
│
├── db/
│   ├── schema/
│   ├── migrations/
│   └── seed/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
└── public/
```

Domain logic harus dipisahkan dari UI.

Jangan menaruh rumus saldo di React component.

---

# 43. Coding Rules for Vibe Coding

Instruksi berikut harus dianggap sebagai aturan utama saat menggunakan AI coding assistant.

## Rule A — Jangan mengarang requirement

AI harus mengikuti PRD ini. Bila ada gap teknis, pilih implementasi paling sederhana yang menjaga requirement inti.

## Rule B — Financial logic first

Sebelum membuat UI kompleks, pastikan:

- data model benar.
- money calculations benar.
- transfer atomic.
- offline mutation aman.
- sync idempotent.

## Rule C — No duplicated business logic

Rumus yang sama tidak boleh di-copy ke banyak component.

Gunakan domain service/function bersama.

## Rule D — No floating point money

Gunakan decimal/numeric pada database dan representation yang aman pada aplikasi.

## Rule E — Validate twice

- client validation untuk UX.
- server validation untuk integrity.

## Rule F — Mutation should be traceable

Setiap mutation lokal harus dapat diidentifikasi melalui operation ID.

## Rule G — Offline is not an error

Ketiadaan internet bukan alasan untuk memblokir fitur inti.

## Rule H — Never silently lose data

Jika sync gagal:

- simpan perubahan lokal.
- tandai gagal.
- tampilkan status.
- sediakan retry.

## Rule I — Prefer small vertical slices

Bangun satu fitur lengkap dari:

```text
DB -> domain -> API -> local DB -> sync -> UI -> test
```

daripada membangun semua UI terlebih dahulu.

## Rule J — Every feature needs states

Minimal:

```text
loading
empty
success
error
offline
syncing
sync_failed
```

---

# 44. Recommended Initial Implementation Order

Ikuti urutan berikut ketika mulai coding:

```text
1. Repository setup
2. TypeScript/domain types
3. Database schema
4. Migrations
5. Finance calculation services
6. Wallet CRUD
7. Category CRUD
8. Transaction CRUD
9. Transfer atomicity
10. Local IndexedDB
11. Sync queue
12. Push/pull synchronization
13. Dashboard
14. Reports
15. Budget
16. Debt/receivables
17. Savings goals
18. PWA
19. E2E tests
20. Android packaging preparation
```

---

# 45. First Vertical Slice

Sebelum membuat seluruh aplikasi, implementasikan slice berikut sampai benar-benar berjalan:

```text
Create Wallet
    ↓
Opening Balance
    ↓
Create Expense
    ↓
Wallet Balance Changes
    ↓
Persist to IndexedDB
    ↓
Queue Sync
    ↓
Push to Server
    ↓
Verify Server
    ↓
Pull/Confirm
    ↓
UI Shows Synced
```

Jika slice ini belum stabil, jangan lanjut membuat fitur besar lain.

---

# 46. Example Acceptance Scenario

### Given

Wallet BCA memiliki opening balance:

```text
Rp3.000.000
```

### When

Pengguna membuat expense:

```text
Makanan
Rp25.000
```

### Then

BCA menjadi:

```text
Rp2.975.000
```

Transaction tercatat sebagai:

```text
EXPENSE
```

dan report expense periode terkait bertambah:

```text
+ Rp25.000
```

### Offline

Jika transaksi dibuat tanpa internet:

- data muncul segera di UI.
- saldo lokal menjadi Rp2.975.000.
- status berubah menjadi pending sync.

### Setelah online

- mutation dipush.
- server menerima satu operation.
- client menerima acknowledgement.
- status menjadi synced.
- saldo tetap Rp2.975.000.

Tidak boleh menjadi Rp2.950.000 akibat duplicate sync.

---

# 47. Product Risks

## Risk 1 — Sync complexity

Offline-first adalah fitur arsitektural, bukan sekadar checkbox.

Mitigation:

- desain sync sejak awal.
- operation IDs.
- revision/versioning.
- automated tests.

## Risk 2 — Incorrect accounting semantics

Hutang, piutang, transfer, dan tabungan dapat menghasilkan definisi saldo yang salah bila dicampur dengan expense/income secara sembarangan.

Mitigation:

- domain model eksplisit.
- financial invariants.
- tests.

## Risk 3 — Overbuilding

Aplikasi dapat menjadi terlalu besar sebelum core ledger stabil.

Mitigation:

- vertical slices.
- phase-based delivery.
- jangan menambah recurring transaction sebelum core sync stabil.

---

# 48. Financial Invariants

Automated tests harus memastikan invariant berikut selalu benar:

### Invariant A

```text
opening_balance + income - expense
```

harus konsisten dengan saldo wallet setelah memperhitungkan transfer.

### Invariant B

Transfer antar-wallet tidak mengubah total aset gabungan wallet.

### Invariant C

Duplicate operation ID tidak menghasilkan duplicate financial effect.

### Invariant D

Delete/reversal tidak meninggalkan financial side effect yang salah.

### Invariant E

Report total berasal dari transaksi yang sama dengan ledger.

---

# 49. Future Roadmap

Setelah MVP stabil:

## Version 2

- Recurring transaction.
- Smart budget rollover.
- Better debt management.
- Reminders.
- Advanced insights.

## Version 3

- Optional authentication.
- Multi-device account sync.
- Cloud backup.
- Android native wrapper.
- Biometric app lock.
- More advanced financial analytics.

## Version 4

- Bank integrations jika memang diperlukan.
- Import transaction.
- Export.
- Automated categorization.

---

# 50. Final Product Definition

FinTrack adalah aplikasi keuangan pribadi **offline-first** yang berpusat pada ledger transaksi dan multiple wallet.

Core financial model:

```text
Wallet
  |
  +-- Income
  |
  +-- Expense
  |
  +-- Transfer
```

Planning layer:

```text
Budget
Savings Goals
Debt / Receivables
```

Analysis layer:

```text
Daily Report
Weekly Report
Monthly Report
Custom Report
Charts
```

Infrastructure layer:

```text
IndexedDB
Sync Queue
Sync API
PostgreSQL
PWA
```

Prioritas pengembangan:

```text
Correctness
> Data integrity
> Offline reliability
> Sync reliability
> Usability
> Visual polish
> Advanced features
```

---

# 51. Master Prompt for AI/Vibe Coding

Gunakan bagian ini sebagai prompt utama saat memulai coding dengan AI coding assistant.

```text
You are the lead full-stack engineer for FinTrack, a production-oriented personal finance application.

Read and follow PRD_FinTrack_Vibe_Coding.md as the source of product requirements.

Core requirements:
- Single personal user.
- No mandatory login in MVP.
- Multiple wallets/accounts.
- Income, expense, and transfer are separate concepts.
- Transfers do not count as income or expense.
- Negative wallet balances are allowed.
- Opening balance is not income.
- Monthly budgets are supported.
- Debt and receivables are supported.
- Savings goals are supported.
- Daily, weekly, monthly, and custom reports are required.
- Week runs Monday to Sunday.
- Currency is IDR.
- Offline-first is mandatory.
- Automatic and manual sync are mandatory.
- Duplicate sync operations must be idempotent.
- Financial calculations must be centralized and testable.
- Do not use floating-point numbers for money.
- UI must work on mobile and desktop.
- Architecture must remain compatible with future Android packaging.

Recommended implementation direction:
- Next.js + TypeScript.
- PostgreSQL.
- Drizzle ORM or Prisma.
- IndexedDB/Dexie for local-first persistence.
- Typed validation with Zod.

Engineering rules:
- Do not put financial logic inside React components.
- Do not duplicate domain calculations.
- Validate on client and server.
- Use database transactions for atomic financial mutations.
- Use operation IDs for sync idempotency.
- Never silently discard unsynced local changes.
- Treat offline state as a supported operating mode.
- Keep the implementation modular but avoid premature microservices.
- Prefer small vertical slices.
- Every feature must have loading, empty, success, error, offline, syncing, and retry states where applicable.
- Write tests for financial invariants before adding visual complexity.

When implementing a feature:
1. Explain the intended data flow briefly.
2. Identify affected schema/domain/API/local-sync layers.
3. Implement the smallest complete vertical slice.
4. Add validation.
5. Add tests.
6. Verify offline behavior.
7. Verify sync behavior.
8. Only then refine the UI.

Never invent a business rule that changes money semantics. When a requirement is ambiguous, preserve data integrity and choose the least destructive behavior.
```

---

# 52. Current Open Decisions

The following technical details may still be selected during implementation without changing the product requirements:

- Exact PostgreSQL hosting provider.
- Drizzle vs Prisma.
- Exact chart library.
- Exact component/UI library.
- Exact sync transport implementation.
- Android packaging technology.
- Error tracking provider.
- Deployment provider.

These are implementation decisions, not product requirements.

---

# 53. Final MVP Checklist

```text
[ ] Next.js project created
[ ] TypeScript configured
[ ] PostgreSQL connected
[ ] Schema created
[ ] Migrations working
[ ] Finance domain services created
[ ] Wallet module complete
[ ] Categories module complete
[ ] Transactions module complete
[ ] Transfers module complete
[ ] Local IndexedDB working
[ ] Sync queue working
[ ] Push/pull sync working
[ ] Manual sync working
[ ] Automatic sync working
[ ] Dashboard complete
[ ] Daily report complete
[ ] Weekly report complete
[ ] Monthly report complete
[ ] Custom report complete
[ ] Budget complete
[ ] Debt/receivables complete
[ ] Savings goals complete
[ ] PWA offline shell complete
[ ] E2E flow passes
[ ] Financial invariants pass
[ ] No duplicate sync effects
[ ] Mobile responsive
[ ] Production error handling
```

---

## End of PRD
