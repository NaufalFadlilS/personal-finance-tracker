# FinTrack — Aplikasi Manajemen Keuangan Pribadi Offline-First

FinTrack adalah aplikasi pencatatan dan pengelolaan keuangan pribadi modern dengan kemampuan **Offline-First**, **Automatic & Manual Synchronization**, **Multi-Wallet**, **Monthly Budget**, **Hutang / Piutang**, **Target Tabungan**, dan **Laporan Keuangan** (Harian, Mingguan Senin–Minggu, Bulanan, dan Kustom).

---

## Fitur Utama

- **Offline-First Architecture**: Aplikasi tetap berfungsi penuh saat offline tanpa internet (`navigator.onLine === false`) menggunakan IndexedDB (Dexie.js).
- **Sinkronisasi Otomatis & Manual**: Perubahan lokal diantrikan dalam Sync Queue dan disinkronkan otomatis saat online kembali atau secara manual melalui tombol "Sync Now".
- **Idempotensi & Anti-Duplikasi**: Setiap operasi mutasi memiliki UUID `operation_id` unik untuk menjamin request yang terkirim ganda tidak menghasilkan transaksi duplikat.
- **Multiple Wallet / Rekening**: Kelola Tunai, Bank BCA, Mandiri, E-Wallet (GoPay, DANA) dengan dukungan **Saldo Negatif (Overdraft)**.
- **Arus Uang Riil**: Pemasukan, Pengeluaran, dan Transfer Antar-Wallet. Transfer terisolasi dari income/expense dan mempertahankan total aset secara akurat.
- **Presisi Finansial**: Angka nominal disimpan dalam satuan integer Rupiah (IDR) tanpa koma desimal, mencegah bug floating-point JavaScript.
- **Budget Bulanan**: Atur batas anggaran per kategori dengan indikator real-time persentase terpakai dan dukungan over-budget (>100%).
- **Hutang & Piutang (Debt / Receivable)**: Pantau pinjaman dan kewajiban dengan pencatatan pembayaran parsial atau pelunasan langsung ke wallet.
- **Target Tabungan (Savings Goals)**: Capai target tabungan impian dengan alokasi bertahap tanpa dianggap sebagai beban pengeluaran konsumtif.
- **Laporan Keuangan**: Ringkasan Harian, Mingguan (Senin s/d Minggu), Bulanan, dan Rentang Tanggal Kustom dalam zona waktu Indonesia (`Asia/Jakarta`).
- **PWA Ready**: Dilengkapi Web App Manifest dan Service Worker offline cache.

---

## Tech Stack

- **Frontend**: Next.js 15 (React 19, App Router, TypeScript)
- **Styling**: Tailwind CSS dengan glassmorphism dan responsive mobile-first UI
- **Local Database**: IndexedDB via Dexie.js
- **Server Database & ORM**: Prisma ORM dengan SQLite (zero-config lokal) / PostgreSQL (production)
- **Validation**: Zod (shared client & server validation schemas)
- **Testing**: Vitest (Unit tests, Integration tests, Data integrity test)

---

## Panduan Instalasi & Menjalankan

### 1. Prasyarat
- Node.js (v20+ / v22+)
- NPM

### 2. Setup Environment Variables
Salin file konfigurasi environment:
```bash
cp .env.example .env
```
Isi `.env` default:
```env
DATABASE_URL="file:./dev.db"
NEXT_PUBLIC_APP_NAME="FinTrack"
NEXT_PUBLIC_TIMEZONE="Asia/Jakarta"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Database Setup & Seeding
Inisialisasi database SQLite dan generate Prisma client:
```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
```

### 5. Menjalankan Mode Development
```bash
npm run dev
```
Buka browser di [http://localhost:3000](http://localhost:3000).

### 6. Menjalankan Unit & Integration Tests
```bash
npm test
```

### 7. Production Build
```bash
npm run build
npm start
```

---

## Dokumentasi Arsitektur & Spesifikasi

Untuk detail teknis lebih lanjut, silakan baca dokumentasi di folder `/docs`:
- [`/docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — Rencana implementasi dan analisis kebutuhan PRD.
- [`/docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Arsitektur Clean Architecture, Domain Layer, dan Local-First design.
- [`/docs/DATABASE.md`](docs/DATABASE.md) — Skema database, entitas relasional, dan tipe numeric.
- [`/docs/API.md`](docs/API.md) — Spesifikasi kontrak REST API route handlers.
- [`/docs/SYNC.md`](docs/SYNC.md) — Mekanisme Sync Queue, auto-sync, retry, dan idempotency.
- [`/docs/FINANCIAL_RULES.md`](docs/FINANCIAL_RULES.md) — Aturan bisnis finansial, transfer atomicity, dan konservasi aset.
- [`/docs/TESTING.md`](docs/TESTING.md) — Strategi pengujian dan verifikasi data integrity.

---

## Lisensi
MIT License.
