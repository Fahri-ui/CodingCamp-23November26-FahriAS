# Design — Expense & Budget Visualizer

## 1. Arsitektur Aplikasi

Aplikasi ini adalah **Single Page Application (SPA) berbasis file statis** yang sepenuhnya berjalan di browser tanpa server. Tidak ada proses build, bundler, atau dependensi runtime di sisi server.

```
Browser
  └── index.html                  ← Titik masuk tunggal
        ├── css/style.css         ← Seluruh styling dan tema
        ├── js/script.js          ← Seluruh logika aplikasi
        └── Chart.js (CDN)        ← Library visualisasi (eksternal)
              │
              └── localStorage    ← Penyimpanan data persisten di browser
```

**Pola arsitektur:** Render-on-State-Change — setiap perubahan data memanggil fungsi render yang memperbarui DOM secara langsung. Tidak ada virtual DOM atau state management library.

---

## 2. Struktur File

```
CodingCamp-23November26-FahriAS/
├── index.html              ← Struktur HTML lengkap, semua section ada di sini
├── css/
│   └── style.css           ← Satu-satunya file CSS (aturan folder)
├── js/
│   └── script.js           ← Satu-satunya file JavaScript (aturan folder)
└── .kiro/
    ├── specs/
    │   └── expense-budget-visualizer/
    │       ├── requirements.md
    │       ├── design.md
    │       └── tasks.md
    └── steering/
        └── project-rules.md
```

---

## 3. Struktur HTML (index.html)

Halaman dibagi menjadi enam bagian utama yang dirender secara linear dari atas ke bawah:

```
<html data-theme="light|dark">
  <head>
    css/style.css
    Chart.js CDN
  </head>
  <body>
    <header .app-header>
      ├── .app-title          "Expense & Budget Visualizer"
      └── #themeToggle        Tombol toggle dark/light mode

    <main .container>
      ├── section .balance-card
      │     └── #totalBalance              Angka total balance
      │
      ├── section .form-card
      │     └── form#transactionForm
      │           ├── input#itemName
      │           ├── input#amount
      │           ├── select#category
      │           └── button[type=submit]
      │
      ├── section .bottom-grid            (grid 2 kolom, 1 kolom di mobile)
      │     ├── div .list-card
      │     │     ├── select#sortSelect
      │     │     └── ul#transactionList  Daftar item <li>
      │     └── div .chart-card
      │           └── canvas#spendingChart
      │
      └── section .summary-card
            ├── #prevMonth / #nextMonth   Navigasi bulan
            ├── #currentMonthLabel
            └── #summaryContent          Baris ringkasan per kategori

    <footer .app-footer>
  </body>
```

---

## 4. Arsitektur JavaScript (script.js)

File `script.js` dibagi 17 bagian dengan komentar pemisah. Berikut struktur logisnya:

### 4.1 State Aplikasi

```javascript
// Sumber kebenaran tunggal — semua render membaca dari sini
let transactions = [];        // Array objek transaksi (dimuat dari localStorage)
let spendingChart = null;     // Referensi instance Chart.js aktif
let summaryMonth = new Date();// Bulan yang sedang dilihat di Monthly Summary
```

**Struktur satu objek transaksi:**
```javascript
{
  id:       string,  // unik, format: base36(timestamp) + random
  name:     string,  // nama item, sudah di-trim
  amount:   number,  // desimal 2 angka, selalu > 0
  category: string,  // 'Food' | 'Transport' | 'Fun'
  date:     string   // ISO 8601, contoh: "2026-01-15T08:30:00.000Z"
}
```

### 4.2 Alur Data Utama

```
Pengguna submit form
       │
       ▼
validateForm()
  ├── GAGAL → tampilkan error, hentikan
  └── LULUS
         │
         ▼
    Buat objek transaksi baru
         │
         ▼
    transactions.unshift(obj)   ← tambah di awal array
         │
         ▼
    saveTransactions()          ← tulis ke localStorage
         │
         ▼
    renderAll()
      ├── renderTotalBalance()
      ├── renderTransactionList()
      ├── renderChart()
      └── renderMonthlySummary()
```

```
Pengguna klik Delete
       │
       ▼
deleteTransaction(id)
  ├── transactions.filter(t => t.id !== id)
  ├── saveTransactions()
  └── renderAll()
```

### 4.3 Fungsi-Fungsi Utama

| Fungsi | Tanggung Jawab |
|--------|----------------|
| `init()` | Memuat tema dan data dari localStorage, memanggil `renderAll()` |
| `loadTransactions()` | Membaca dan mem-parse `localStorage['ebv_transactions']`; mengembalikan `[]` jika gagal |
| `saveTransactions()` | Menulis `transactions` ke `localStorage` sebagai JSON string |
| `validateForm()` | Memeriksa ketiga field; menambah class `invalid` dan teks error jika gagal |
| `clearErrors()` | Menghapus semua class `invalid` dan teks error |
| `generateId()` | Menghasilkan ID unik dari `Date.now()` base36 + random string |
| `deleteTransaction(id)` | Memfilter array, menyimpan, dan merender ulang |
| `getSortedTransactions()` | Mengembalikan salinan `transactions` yang diurutkan sesuai `sortSelect.value` |
| `formatCurrency(value)` | Mengubah angka ke string `$X,XXX.XX` |
| `renderTotalBalance()` | Menjumlah semua amount dan memperbarui `#totalBalance` |
| `renderTransactionList()` | Membangun ulang seluruh `<ul>` dari `getSortedTransactions()` |
| `renderChart()` | Membuat atau memperbarui instance Chart.js dengan data terkini |
| `getCategoryTotals(txList)` | Merangkum total amount per kategori dari array yang diberikan |
| `getMonthKey(date)` | Mengubah ISO date string ke key `"YYYY-MM"` untuk pengelompokan bulanan |
| `renderMonthlySummary()` | Memfilter transaksi berdasarkan `summaryMonth`, merender baris per kategori |
| `applyTheme(theme)` | Mengatur `data-theme` pada `<html>` dan ikon tombol; merender ulang chart |
| `toggleTheme()` | Membaca tema aktif, menukar, menyimpan, dan menerapkan |
| `escapeHtml(str)` | Mengubah karakter HTML berbahaya menjadi entitas untuk mencegah XSS |
| `renderAll()` | Memanggil keempat fungsi render sekaligus |

### 4.4 Penanganan Chart.js

Chart dikelola sebagai instance tunggal yang disimpan di variabel `spendingChart`:

```
renderChart() dipanggil
  │
  ├── Hitung totals dari transactions (semua waktu, bukan per bulan)
  │
  ├── Jika tidak ada data:
  │     ├── Tampilkan #chartEmpty
  │     ├── Destroy instance Chart.js jika ada
  │     └── Set spendingChart = null
  │
  └── Jika ada data:
        ├── Sembunyikan #chartEmpty
        ├── Jika spendingChart sudah ada → update data + options + .update()
        └── Jika belum ada → new Chart(canvas, config)
```

Strategi update (bukan recreate) digunakan agar transisi lebih mulus saat data berubah.

---

## 5. Sistem Tema (Dark/Light Mode)

Tema diimplementasikan sepenuhnya melalui **CSS custom properties** yang didefinisikan di dua selector:

```css
:root { ... }              /* nilai untuk data-theme="light" (default) */
[data-theme="dark"] { ... } /* nilai untuk data-theme="dark" */
```

JavaScript hanya menukar atribut `data-theme` di `<html>`:
```javascript
document.documentElement.setAttribute('data-theme', 'dark' | 'light');
```

Semua elemen yang bergantung pada tema (background, teks, border, shadow, input, badge warna) membaca nilai dari custom property yang sama, sehingga pergantian tema terjadi seketika tanpa perlu mengganti class satu per satu.

**Variabel tema utama:**

| Variabel | Light | Dark |
|----------|-------|------|
| `--bg-page` | `#f0f2f5` | `#0f0f1a` |
| `--bg-card` | `#ffffff` | `#1a1a2e` |
| `--text-primary` | `#1a1a2e` | `#edf2f4` |
| `--accent` | `#4361ee` | `#5b8dee` |
| `--balance-color` | `#4361ee` | `#7aa0f5` |
| `--input-bg` | `#ffffff` | `#22223b` |

---

## 6. Penyimpanan Local Storage

Dua key digunakan di localStorage:

| Key | Tipe Nilai | Contoh |
|-----|-----------|--------|
| `ebv_transactions` | JSON Array | `[{"id":"lp3abc","name":"Lunch","amount":12.50,"category":"Food","date":"2026-01-15T08:00:00.000Z"}]` |
| `ebv_theme` | String | `"dark"` atau `"light"` |

**Strategi error handling:** `loadTransactions()` membungkus `JSON.parse` dalam blok `try/catch`. Jika data di localStorage rusak, fungsi mengembalikan array kosong agar aplikasi tetap berjalan.

---

## 7. Layout & Responsivitas (CSS)

Layout menggunakan **CSS Flexbox** dan **CSS Grid**:

```
.container (flex, column, max-width 900px, margin auto)
  ├── .balance-card         (text-center)
  ├── .form-card
  ├── .bottom-grid          ← grid-template-columns: 1fr 1fr
  │     ├── .list-card
  │     └── .chart-card
  └── .summary-card
```

**Breakpoint responsif:**
```css
@media (max-width: 640px) {
  .bottom-grid { grid-template-columns: 1fr; }
}
```

Di layar ≤ 640px, Daftar Transaksi dan Chart ditumpuk secara vertikal.

---

## 8. Warna Kategori

Warna kategori didefinisikan di dua tempat dan harus selalu konsisten:

| Kategori | Hex | Digunakan di |
|----------|-----|-------------|
| Food | `#2ec4b6` | Chart.js, badge CSS, CSS variable `--category-food` |
| Transport | `#4361ee` | Chart.js, badge CSS, CSS variable `--category-transport` |
| Fun | `#ff9f1c` | Chart.js, badge CSS, CSS variable `--category-fun` |
| Lainnya (fallback) | `#a8a8b3` | Chart.js saja (`DEFAULT_COLOR`) |

Warna badge di mode gelap memiliki nilai yang sedikit lebih terang untuk tetap terbaca di atas background gelap, didefinisikan via selector `[data-theme="dark"] .transaction-category[data-cat="..."]`.

---

## 9. Keamanan

Semua teks dari input pengguna yang dimasukkan ke DOM melalui `innerHTML` terlebih dahulu diproses oleh `escapeHtml()`:

```javascript
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
```

Fungsi ini mencegah injeksi HTML/JavaScript (XSS) dari nilai `name`, `category`, dan `id` transaksi.
