# DESIGN.md — FinTrack
## Product Design Specification — Anti AI Slop

**Version:** 1.0  
**Status:** Ready for implementation  
**Product:** FinTrack  
**Primary platform:** Web/PWA  
**Future platform:** Android  
**Design direction:** Quiet utility / editorial finance / practical, dense, trustworthy  
**Primary currency:** IDR  
**Audience:** Individual personal-finance user  

---

# 0. Design Intent

FinTrack bukan dashboard SaaS generik, bukan landing page startup, dan bukan template "AI-generated fintech".

Desain harus terasa seperti **alat yang dipakai setiap hari**: cepat, tenang, jelas, sedikit editorial, dan sangat berorientasi pada data.

Karakter yang dicari:

- tenang, bukan mencolok;
- padat informasi, tetapi tidak sesak;
- memiliki hirarki visual yang kuat;
- angka menjadi objek utama, bukan dekorasi;
- navigasi terasa familiar;
- warna digunakan sebagai bahasa data, bukan ornamen;
- setiap komponen punya fungsi nyata.

Karakter yang harus dihindari:

- glassmorphism;
- gradient background yang tidak punya fungsi;
- dashboard penuh kartu identik;
- semua elemen berbentuk pill;
- border-radius ekstrem di seluruh komponen;
- icon berlebihan;
- ilustrasi abstrak sebagai filler;
- heading besar yang memakan layar;
- efek glow/neon;
- shadow tebal;
- copywriting sok "AI-powered";
- animasi yang tidak membantu tugas pengguna;
- warna berbeda untuk setiap kartu hanya agar terlihat menarik;
- layout yang terlihat seperti template generator.

---

# 1. Design Principles

## 1.1 Data Before Decoration

Pengguna datang untuk mengetahui uang mereka.

Prioritas visual:

```text
Saldo
↓
Arus kas
↓
Transaksi
↓
Budget
↓
Insight / pola
↓
Detail tambahan
```

Bukan:

```text
Hero besar
↓
Gradient
↓
Illustration
↓
Card-card
↓
Data
```

---

## 1.2 One Primary Action Per Context

Setiap halaman harus mempunyai satu aksi utama.

Contoh:

Dashboard:

> Tambah transaksi

Wallet:

> Tambah wallet

Budget:

> Buat budget

Target:

> Tambah target

Jangan menampilkan 5 tombol primer dengan bobot visual yang sama.

---

## 1.3 Financial Numbers Must Be Scannable

Nominal harus mudah dibaca dari jarak pandang normal.

Gunakan:

```text
Rp 4.250.000
```

bukan:

```text
Saldo total Anda saat ini adalah Rp4.250.000
```

Label menjelaskan angka. Angka tidak disembunyikan dalam paragraf.

---

## 1.4 Density Over Empty Space

FinTrack bukan portfolio website.

Gunakan whitespace secukupnya, tetapi jangan membuat dashboard terlihat kosong demi tren visual minimalis.

Data yang berkaitan boleh berada lebih dekat satu sama lain.

Gunakan density lebih tinggi untuk:

- transaction list;
- report table;
- wallet list;
- budget list.

Gunakan density lebih rendah untuk:

- form;
- confirmation;
- empty states;
- critical warnings.

---

## 1.5 Calm by Default

Warna alarm hanya digunakan ketika diperlukan.

Contoh:

- expense biasa tidak perlu terlihat seperti error;
- budget 70% tidak perlu merah;
- budget melewati 100% boleh memakai status destructive;
- saldo negatif tidak boleh disamarkan, tetapi juga tidak perlu dibuat dramatis.

---

# 2. Visual Direction

## 2.1 Overall Aesthetic

Arah visual:

**Editorial utility + modern personal finance tool.**

Bayangkan perpaduan antara:

- spreadsheet yang dirapikan;
- aplikasi finance yang mature;
- editorial typography;
- mobile utility app.

Bukan:

- crypto dashboard;
- AI SaaS;
- gaming finance app;
- banking advertisement.

---

# 3. Color System

Gunakan palet yang relatif netral.

> Warna final dapat disesuaikan saat visual QA, tetapi prinsip penggunaan warnanya harus dipertahankan.

## 3.1 Core Tokens

```css
--background: #F7F7F5;
--surface: #FFFFFF;
--surface-muted: #F0F0EC;
--text-primary: #171717;
--text-secondary: #686868;
--text-tertiary: #8E8E8E;
--border: #DEDED8;
--border-strong: #C8C8C0;

--income: #176B4D;
--income-soft: #EAF5EF;

--expense: #A33A32;
--expense-soft: #F8ECEA;

--accent: #314E72;
--accent-soft: #EBF0F7;

--warning: #8A641A;
--warning-soft: #F8F0DD;

--danger: #A33A32;
--danger-soft: #F8ECEA;
```

### Rule

Tidak semua component harus diberi background warna.

Default surface tetap netral.

Warna hanya memberi semantik:

```text
Hijau  = money in / positive
Merah  = money out / negative / destructive
Biru   = informational / navigation / selected state
Kuning = warning
Netral = normal content
```

Jangan memakai hijau hanya karena "finance".

---

# 4. Typography

Gunakan satu keluarga sans-serif utama dan satu opsi numerik/tabular apabila diperlukan.

Recommended:

```text
Primary: Inter
Fallback: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
```

Angka finansial harus menggunakan `font-variant-numeric: tabular-nums` jika tersedia.

## Scale

```text
Display / balance: 36–44px
Page title: 28–32px
Section title: 18–20px
Body: 14–16px
Secondary: 13–14px
Caption: 12px
```

Desktop balance dapat besar, tetapi tidak boleh menjadi hero banner.

Contoh:

```text
TOTAL SALDO
Rp 4.250.000

↑ Rp 375.000 bulan ini
```

Hindari:

```text
YOUR FINANCIAL JOURNEY
# Rp 4.250.000
Take control of your future ✨
```

---

# 5. Spacing System

Base unit:

```text
4px
```

Gunakan kelipatan konsisten:

```text
4
8
12
16
20
24
32
40
48
64
```

Default page padding:

Desktop:

```text
32px
```

Tablet:

```text
24px
```

Mobile:

```text
16px
```

---

# 6. Border Radius

Radius harus moderat.

```text
small control: 6px
button/input: 8px
surface/card: 10px
modal: 12px
```

Dilarang menjadikan semua komponen `border-radius: 9999px`.

Pill hanya untuk:

- status;
- filter aktif tertentu;
- tag kecil.

---

# 7. Shadows

Gunakan shadow minimal.

Default surface lebih banyak dibedakan melalui:

- border;
- surface tone;
- spacing.

Gunakan shadow hanya ketika element benar-benar melayang:

- dropdown;
- modal;
- command menu;
- floating mobile action.

Jangan memberi shadow ke setiap card.

---

# 8. Layout System

## Desktop

Shell:

```text
┌──────────────────────────────────────────────────────────────┐
│ Sidebar       │ Topbar                                      │
│               ├──────────────────────────────────────────────┤
│               │                                              │
│               │ Main content                                 │
│               │                                              │
│               │                                              │
└──────────────────────────────────────────────────────────────┘
```

Sidebar width:

```text
240–264px
```

Main content max width:

```text
1280–1440px
```

Jangan membuat content memenuhi layar 1920px tanpa batas.

---

## Tablet

Sidebar dapat menjadi compact navigation.

Grid beralih dari 4 kolom menjadi 2 kolom.

---

## Mobile

Gunakan:

```text
Top bar
Content
Bottom navigation
```

Bottom navigation:

```text
Home
Transactions
Budget
Reports
More
```

Action utama "Tambah" dapat menjadi floating action atau tombol prominent di header, tetapi jangan keduanya sekaligus.

---

# 9. App Shell

## Desktop Navigation

```text
FINTRACK

Overview
Transactions
Wallets
Budget
Debts
Goals
Reports

────────────────
Settings
Sync status
```

Logo tidak perlu simbol kompleks.

Wordmark sederhana lebih cocok.

---

# 10. Dashboard Design

Dashboard tidak boleh terdiri dari 10 kartu yang semuanya sama ukuran.

Gunakan hirarki:

```text
┌──────────────────────────────────────────────────────────────┐
│ Good evening                                                 │
│ Financial overview · September 2026                          │
│                                                              │
│ Total balance                                                │
│ Rp 4.250.000                                  [Add income]   │
│                                                [Add expense] │
├──────────────────────────────┬───────────────────────────────┤
│ Cash flow                    │ Wallets                       │
│                              │                               │
│ Income   Rp 5.000.000        │ BCA       Rp 2.500.000        │
│ Expense  Rp 2.250.000        │ DANA      Rp 1.250.000        │
│ Net      Rp 2.750.000        │ Cash        Rp 500.000        │
│                              │ GoPay       Rp 250.000        │
│ [chart]                      │                               │
├──────────────────────────────┴───────────────────────────────┤
│ Recent transactions                                           │
│ ...                                                          │
├──────────────────────────────┬───────────────────────────────┤
│ Budget status                │ Spending by category          │
│ ...                          │ ...                           │
└──────────────────────────────┴───────────────────────────────┘
```

Saldo utama mempunyai visual weight terbesar.

---

# 11. Dashboard Header

Gunakan contextual greeting secukupnya.

Contoh:

```text
Good evening
September 30, 2026
```

Bukan:

```text
Welcome back, champion!
Let's crush your financial goals today 🚀
```

Tone harus dewasa dan utilitarian.

---

# 12. Transaction Design

Transaksi adalah objek paling sering digunakan.

## Desktop

Tabel:

```text
Date      Description        Category       Wallet      Amount
30 Sep    Makan siang        Makanan        BCA        -Rp 25.000
30 Sep    Freelance          Freelance      BCA       +Rp 500.000
29 Sep    Bensin             Transportasi   DANA       -Rp 50.000
```

Alignment:

- Date: left
- Description: left
- Category: left
- Wallet: left
- Amount: right

Nominal selalu rata kanan.

---

## Mobile

Jangan memaksa tabel lebar.

Gunakan row:

```text
Makan siang                         -Rp 25.000
Makanan · BCA                     30 Sep 2026
```

Baris cukup besar untuk disentuh.

Minimum touch target:

```text
44px
```

---

# 13. Add Transaction UX

Form harus terasa cepat.

Urutan:

```text
Type
↓
Amount
↓
Wallet
↓
Category
↓
Date
↓
Note
↓
Save
```

Default focus pada nominal setelah type dipilih.

Jangan memulai dengan 10 field sekaligus dalam visual yang sama berat.

---

# 14. Transaction Type Switcher

Gunakan segmented control:

```text
[ Expense ] [ Income ]
```

Untuk transfer gunakan flow khusus, bukan tiga tab yang memenuhi lebar form.

Selected state jelas tetapi sederhana.

---

# 15. Money Input

Nominal harus menjadi input terbesar dalam form.

Contoh:

```text
Amount

Rp 25.000
```

Input harus mendukung numeric keypad di mobile.

Jangan menjadikan prefix `Rp` sebagai teks dekoratif terpisah yang membingungkan cursor.

---

# 16. Transfer UX

Transfer harus terasa berbeda dari expense.

Visual:

```text
BCA
        ↓
      Rp 500.000
        ↓
DANA
```

Source dan destination harus sangat jelas.

Tambahkan helper text:

> Transfer antar-wallet tidak memengaruhi total pengeluaran.

Tidak perlu menampilkan paragraf panjang.

---

# 17. Wallet Page

Wallet page memiliki dua level.

## Overview

```text
Wallets

Total balance
Rp 4.250.000

[+ Add wallet]

BCA
Bank · Rp 2.500.000

DANA
E-Wallet · Rp 1.250.000

Cash
Cash · Rp 500.000
```

## Wallet Detail

```text
BCA
Rp 2.500.000

September 2026

Income      Rp 5.000.000
Expense     Rp 2.500.000

Transactions
...
```

Jangan membuat setiap wallet menjadi giant colored card.

---

# 18. Negative Balance

Saldo negatif diperbolehkan.

Contoh:

```text
BCA
-Rp 125.000
```

Visual treatment:

- nominal memakai semantic expense color;
- label tetap netral;
- tampilkan context bila berguna;
- jangan menampilkan alarm besar.

Contoh:

```text
Balance
-Rp 125.000

Below zero
```

---

# 19. Budget Design

Budget harus berfokus pada progress.

Contoh:

```text
Food
Rp 750.000 / Rp 1.000.000

███████████████░░░░░

75%                         Rp 250.000 left
```

Status:

```text
0–69%     normal
70–89%    attention
90–100%   warning
>100%     exceeded
```

Ini adalah visual guideline, bukan business rule baru.

---

# 20. Budget Overview

Gunakan list/table sebagai default.

```text
Budget                         Used        Left
Food                           75%         Rp 250k
Transport                      60%         Rp 200k
Entertainment                 90%          Rp 25k
Shopping                       30%        Rp 350k
```

Chart hanya sebagai pendamping.

Jangan menjadikan donut chart sebagai satu-satunya cara memahami budget.

---

# 21. Debts & Receivables

Halaman harus membuat status sangat mudah dipindai.

```text
Money owed to me
Rp 1.250.000

Money I owe
Rp 750.000
```

Item:

```text
Budi
Receivable
Rp 500.000
Due 12 Oct
```

Untuk debt:

```text
Internet provider
Debt
Rp 300.000
Due 10 Oct
```

Hindari label yang ambigu seperti `Balance`. Gunakan:

- Owed to me
- I owe
- Remaining
- Paid

---

# 22. Savings Goals

Goal bukan sekadar progress card.

Gunakan struktur:

```text
Laptop

Rp 6.500.000 saved
of Rp 10.000.000

65%

Target: March 2027

[Add contribution]
```

Tampilkan deadline hanya jika user memasukkannya.

Jangan membuat target terlihat seperti gamification kecuali fitur gamifikasi memang ditambahkan nanti.

---

# 23. Reports

Reports adalah ruang analisis, bukan dashboard kedua yang penuh kartu.

## Header

```text
Reports

[Daily] [Weekly] [Monthly] [Custom]

September 2026                  < >
```

## Summary

```text
Income        Rp 5.000.000
Expense       Rp 2.250.000
Net           Rp 2.750.000
```

## Primary visualization

Gunakan satu chart utama yang menjawab pertanyaan periode.

Contoh monthly:

> Bagaimana income dan expense bergerak sepanjang bulan?

Contoh weekly:

> Hari mana yang menghasilkan pengeluaran terbesar?

Contoh category:

> Ke mana uang paling banyak pergi?

Jangan menampilkan 6 chart sekaligus hanya demi mengisi layar.

---

# 24. Date Controls

Date picker harus menggunakan konteks yang jelas.

Preset:

```text
Today
This week
This month
Last week
Last month
Custom
```

Weekly report selalu:

```text
Monday → Sunday
```

Untuk mobile, date control dibuat full-width dan mudah dijangkau.

---

# 25. Sync UX

Offline-first harus terlihat, tetapi tidak boleh mengganggu.

## Online

```text
Synced just now
```

## Pending

```text
3 changes waiting to sync
```

## Syncing

```text
Syncing…
```

## Failed

```text
Couldn't sync 2 changes
[Sync now]
```

## Conflict

```text
Review 1 conflicting change
```

Jangan menggunakan modal terus-menerus untuk sync biasa.

Sync status lebih cocok sebagai:

- topbar indicator;
- subtle banner;
- settings item;
- inline state.

---

# 26. Sync Indicator Design

Gunakan icon + text pendek.

Contoh:

```text
● Synced
```

atau:

```text
↻ Syncing
```

Jangan menggunakan progress spinner permanen.

---

# 27. Offline Banner

Ketika offline:

```text
You're offline. Changes are saved on this device and will sync when you're back online.
```

Banner harus:

- ringkas;
- informative;
- tidak panik;
- tidak memblokir interaksi.

Dismissible jika status offline tetap terlihat di topbar.

---

# 28. Empty States

Empty state harus menjawab:

1. Apa yang kosong?
2. Mengapa penting?
3. Apa tindakan berikutnya?

Contoh Transactions:

```text
No transactions yet
Your income and expenses will appear here.

[Add your first transaction]
```

Bukan:

```text
Nothing here yet ✨
Start your amazing financial journey!
```

---

# 29. Loading States

Prefer skeleton untuk data yang memang belum tersedia.

Contoh:

```text
Total balance
████████████

Wallets
████████████████
████████████████
```

Jangan menggunakan spinner satu halaman penuh untuk fetch kecil.

---

# 30. Error States

Error harus menjelaskan dampak kepada pengguna.

Contoh:

```text
Couldn't load this report.
Your saved transactions are still safe.

[Try again]
```

Jika offline tetapi data lokal tersedia, tampilkan data lokal daripada blank page.

---

# 31. Confirmation & Destructive Actions

Delete transaction bukan aksi yang boleh terjadi karena satu tap accidental.

Untuk penghapusan penting:

```text
Delete transaction?

Makan siang
-Rp 25.000

This will remove the transaction from your ledger.

[Cancel] [Delete]
```

Tombol destructive hanya muncul di context yang relevan.

---

# 32. Toasts

Gunakan toast untuk feedback ringan.

Contoh:

```text
Transaction saved
```

```text
Wallet updated
```

```text
Changes queued for sync
```

Jangan memakai toast untuk informasi yang membutuhkan tindakan user.

---

# 33. Modal Rules

Modal digunakan untuk:

- confirmation;
- short focused creation/edit flows;
- conflict resolution.

Jangan menaruh seluruh halaman form kompleks di modal desktop.

Mobile creation form lebih baik menjadi full-screen route/sheet.

---

# 34. Forms

Form rules:

- label selalu terlihat;
- placeholder bukan pengganti label;
- error berada dekat field;
- required state jelas;
- keyboard type benar di mobile;
- disabled state dibedakan dengan read-only;
- submit button memiliki label spesifik.

Hindari:

```text
Save
```

jika context bisa lebih jelas:

```text
Add expense
Create budget
Add contribution
```

---

# 35. Accessibility

Target minimal WCAG AA.

Wajib:

- keyboard navigation;
- visible focus state;
- semantic HTML;
- proper label/input relation;
- aria-label hanya ketika memang perlu;
- contrast memadai;
- status tidak hanya dibedakan dengan warna;
- touch target mobile minimal sekitar 44px;
- charts menyediakan accessible summary/table.

Jangan membuat teks abu-abu terlalu pucat hanya demi estetika.

---

# 36. Motion

Motion sangat terbatas.

Gunakan hanya untuk:

- opening/closing sheet;
- dropdown;
- confirmation feedback;
- subtle state transition.

Durasi default:

```text
120–220ms
```

Respect:

```text
prefers-reduced-motion
```

Jangan memberi animasi count-up pada setiap nominal setiap render.

---

# 37. Icons

Gunakan satu icon library secara konsisten.

Recommended:

```text
Lucide
```

Icon harus membantu recognition.

Jangan menaruh icon di setiap label hanya supaya UI terlihat ramai.

Aturan:

```text
Icon + label > icon tanpa konteks
```

terutama untuk navigasi penting.

---

# 38. Chart Guidelines

Chart harus menjawab pertanyaan spesifik.

## Line chart

Untuk:

- trend saldo;
- income/expense over time.

## Bar chart

Untuk:

- expense per day;
- category comparison.

## Donut chart

Boleh digunakan untuk:

- komposisi kategori.

Tetapi jangan menjadikannya default untuk semua data.

## Rule

Jika data tetap bisa dipahami lebih cepat melalui tabel, tampilkan tabel atau data labels juga.

---

# 39. Dashboard Breakpoints

Recommended:

```text
mobile: < 768px
tablet: 768–1023px
desktop: >= 1024px
wide: >= 1440px
```

Jangan mendesain mobile sebagai desktop yang diperkecil.

---

# 40. Mobile Bottom Navigation

Urutan:

```text
Home
Transactions
Budget
Reports
More
```

Jumlah item maksimal 5.

Fitur seperti Wallets, Debts, Goals dapat berada di `More` jika tidak cukup ruang.

---

# 41. Mobile Add Flow

Mobile harus memiliki alur pencatatan yang sangat cepat.

Ideal:

```text
Tap +
↓
Expense / Income
↓
Amount
↓
Wallet + Category
↓
Save
```

Catatan dan tanggal dapat berada di bagian secondary jika tanggal default = hari ini.

Jangan memaksa user mengisi detail yang sudah bisa di-default oleh sistem.

---

# 42. Desktop Keyboard UX

Tambahkan shortcut hanya untuk aksi yang berguna.

Contoh potensial:

```text
N        new transaction
/        search
Esc      close dialog
```

Shortcut tidak boleh mengganggu input text.

---

# 43. Content Tone

Bahasa UI utama: **Bahasa Indonesia**.

Tone:

- jelas;
- dewasa;
- langsung;
- tidak menggurui;
- tidak berlebihan;
- tidak seperti marketing.

Contoh yang baik:

```text
Pengeluaran bulan ini
Rp 2.250.000
```

```text
Budget makanan tersisa
Rp 250.000
```

```text
3 perubahan menunggu sinkronisasi
```

Contoh buruk:

```text
Mantap! Kamu sudah berhasil menghemat banyak banget! 🎉
```

kecuali produk memang nantinya mengembangkan layer gamification.

---

# 44. Naming Rules

Gunakan istilah konsisten:

```text
Pemasukan
Pengeluaran
Transfer
Wallet
Kategori
Budget
Hutang
Piutang
Target tabungan
Laporan
Sinkronisasi
```

Jangan berganti-ganti:

```text
Income / Pemasukan / Money In / Revenue
```

untuk konsep yang sama di UI utama.

Internal code boleh memakai istilah English jika itu dipilih dalam architecture.

---

# 45. Component Inventory

Komponen utama yang perlu dibuat sebagai reusable components:

```text
AppShell
Sidebar
Topbar
MobileBottomNav
PageHeader
MoneyDisplay
MoneyInput
TransactionRow
TransactionTable
TransactionTypeSwitch
WalletRow
WalletBalance
BudgetProgress
DebtRow
GoalProgress
DateRangePicker
PeriodSwitcher
SyncStatus
OfflineBanner
EmptyState
Skeleton
ConfirmDialog
Toast
StatusBadge
ChartCard
```

Jangan membuat component hanya karena file terlihat terlalu panjang; buat component ketika memiliki tanggung jawab visual/behavior yang jelas dan digunakan ulang.

---

# 46. Component Styling Rules

Jangan membuat setiap component memiliki style sendiri yang tidak konsisten.

Gunakan design tokens untuk:

- color;
- spacing;
- typography;
- radius;
- shadows;
- breakpoints;
- z-index.

Prefer:

```text
Design token → component → page
```

bukan:

```text
Page A = custom values
Page B = custom values
Page C = custom values
```

---

# 47. Card Rules

Card digunakan bila sebuah kelompok informasi memang membutuhkan grouping.

Card tidak boleh menjadi default wrapper untuk setiap element.

Boleh menggunakan section tanpa card:

```text
Recent transactions
────────────────────────────
...
```

Ini justru lebih disukai untuk content yang padat.

---

# 48. Visual Hierarchy Rules

Setiap page harus mempunyai:

```text
Level 1 — page purpose
Level 2 — primary number/action
Level 3 — supporting data
Level 4 — metadata
```

Jika semua teks bold, maka tidak ada hierarchy.

Jika semua card berwarna, maka tidak ada semantic weight.

---

# 49. Anti AI Slop Checklist

Sebelum sebuah halaman dianggap final, cek:

```text
[ ] Tidak memakai gradient dekoratif
[ ] Tidak memakai glassmorphism
[ ] Tidak semua komponen berupa rounded card
[ ] Tidak semua button berupa pill
[ ] Tidak ada icon dekoratif yang tidak memiliki fungsi
[ ] Tidak ada emoji di UI utama kecuali ada alasan produk
[ ] Tidak ada headline marketing kosong
[ ] Tidak ada excessive shadow
[ ] Tidak ada 5+ accent colors tanpa fungsi semantic
[ ] Tidak ada chart hanya untuk mengisi ruang
[ ] Tidak ada large empty hero area tanpa kebutuhan
[ ] Data utama dapat ditemukan kurang dari 3 detik
[ ] Nominal mudah dibaca
[ ] Mobile tidak terasa sebagai desktop yang diperkecil
[ ] State offline/sync terlihat tetapi tidak mengganggu
[ ] Empty state memberi tindakan berikutnya
[ ] Error state memberi konteks dan recovery
[ ] Typography memiliki hierarchy nyata
[ ] Spacing konsisten
[ ] Component tidak dibuat berlebihan
```

---

# 50. Anti-Pattern Gallery

## Anti-pattern 1 — Everything Card

Dilarang:

```text
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ Income      │ │ Expense     │ │ Balance     │
└─────────────┘ └─────────────┘ └─────────────┘

┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ Budget      │ │ Wallet      │ │ Goals       │
└─────────────┘ └─────────────┘ └─────────────┘
```

Jika semuanya kartu, tak ada yang terasa penting.

Prefer satu atau dua blok utama + lists/sections.

---

## Anti-pattern 2 — Giant Gradient

Dilarang:

```text
████████████████████████████
   Rp 4.250.000 ✨
   Your money, your future
████████████████████████████
```

Saldo bukan marketing hero.

---

## Anti-pattern 3 — Generic SaaS Sidebar

Dilarang menjejalkan:

```text
Dashboard
Analytics
Insights
Reports
Overview
Statistics
Performance
AI Assistant
```

padahal aplikasi hanya mengelola keuangan pribadi.

Navigation harus mengikuti mental model produk.

---

## Anti-pattern 4 — Chart Soup

Dilarang memenuhi halaman dengan:

```text
Donut + Line + Bar + Area + Radar + KPI Cards
```

Pilih visualisasi sesuai pertanyaan.

---

# 51. Responsive Behavior Matrix

| Component | Desktop | Tablet | Mobile |
|---|---|---|---|
| Sidebar | Fixed | Compact/optional | Bottom nav |
| Dashboard grid | 2–3 columns | 2 columns | 1 column |
| Transaction table | Full | Condensed | List |
| Form | Centered panel | Centered panel | Full screen |
| Wallets | List/grid | List | List |
| Charts | Side-by-side when useful | Stacked | Stacked |
| Date controls | Inline | Inline | Full width |
| Sync status | Topbar | Topbar | Topbar/compact |

---

# 52. States Every Screen Must Consider

Setiap page/component interaktif minimal perlu memikirkan:

```text
Default
Loading
Empty
Error
Offline
Pending sync
Synced
Conflict
Disabled
Focused
Hovered
Pressed
```

Tidak semua state harus selalu terlihat dalam UI, tetapi state behavior harus didefinisikan.

---

# 53. Financial Context Rules

## Expense

Visual cue:

```text
− Rp 25.000
```

## Income

```text
+ Rp 500.000
```

## Transfer

```text
BCA → DANA
Rp 500.000
```

Transfer tidak diberi warna income atau expense karena bukan keduanya.

---

# 54. Report Comparison

Untuk perbandingan periode:

```text
September
Income       Rp 5.000.000
Expense      Rp 2.250.000

August
Income       Rp 4.500.000
Expense      Rp 2.700.000
```

Perubahan tampil sebagai data pendukung, bukan badge marketing.

Contoh:

```text
Expense
−Rp 450.000 vs August
```

---

# 55. Data Visualization Accessibility

Jangan hanya bergantung pada hue.

Contoh:

```text
Income   + Rp 5.000.000
Expense  − Rp 2.250.000
```

Tanda `+` dan `−` membantu pengguna bahkan tanpa warna.

---

# 56. Implementation Rules for AI Coding Agents

AI coding agent harus mengikuti DESIGN.md sebelum membuat UI.

## Rule 1

Jangan membuat design pattern baru apabila pattern yang sama sudah tersedia.

## Rule 2

Jangan menambahkan gradient, glassmorphism, floating blobs, glow, atau decorative illustration kecuali requirement eksplisit.

## Rule 3

Jangan mengubah semua section menjadi card.

## Rule 4

Jangan menggunakan heading marketing.

## Rule 5

Jangan memilih palette baru per halaman.

## Rule 6

Jangan membuat component visual yang tidak mempunyai semantic purpose.

## Rule 7

Jangan menggunakan icon sebagai dekorasi.

## Rule 8

Jangan membuat UI berbeda secara liar antar halaman.

## Rule 9

Reuse tokens dan components terlebih dahulu.

## Rule 10

Setiap halaman harus lulus Anti AI Slop Checklist sebelum dianggap selesai.

---

# 57. Definition of Visual Done

UI dianggap selesai apabila:

```text
[ ] Desktop responsive
[ ] Tablet responsive
[ ] Mobile responsive
[ ] Typography hierarchy consistent
[ ] Color semantic consistent
[ ] Money formatting consistent
[ ] Forms accessible
[ ] Touch targets adequate
[ ] Loading state exists
[ ] Empty state exists
[ ] Error state exists
[ ] Offline state exists where relevant
[ ] Sync state exists where relevant
[ ] No generic AI-SaaS decoration
[ ] No unnecessary cards
[ ] No unnecessary animation
[ ] No layout overflow
[ ] No text clipping
[ ] Charts readable
[ ] Data tables scannable
```

---

# 58. Recommended Page Map

```text
/
├── Dashboard
├── Transactions
│   ├── All
│   ├── Income
│   ├── Expense
│   └── Transfer
├── Wallets
│   ├── Overview
│   └── Wallet Detail
├── Budget
├── Debts
├── Goals
├── Reports
│   ├── Daily
│   ├── Weekly
│   ├── Monthly
│   └── Custom
└── Settings
```

---

# 59. Final Design Statement

FinTrack harus terlihat seperti aplikasi yang dibuat untuk **dipakai**, bukan aplikasi yang dibuat untuk memenangkan screenshot.

Keputusan visual utama:

```text
Less decoration.
More hierarchy.
More useful density.
Better numbers.
Clearer states.
Fewer gimmicks.
```

Target akhirnya adalah ketika seseorang melihat FinTrack, kesan pertamanya bukan:

> "Ini dibuat AI."

melainkan:

> "Saya langsung tahu uang saya ada di mana dan apa yang sedang terjadi."
