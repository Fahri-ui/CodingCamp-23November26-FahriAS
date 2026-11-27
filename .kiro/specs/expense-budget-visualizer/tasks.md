# Tasks — Expense & Budget Visualizer

## Keterangan Status

| Simbol | Arti |
|--------|------|
| ✅ | Selesai dan berjalan di aplikasi |
| ⬜ | Tidak diimplementasikan (optional, tidak dipilih) |

---

## Fase 1 — Fondasi Proyek

### TASK-01 — Inisialisasi Struktur Folder
**Status:** ✅ Selesai

Buat struktur folder sesuai aturan proyek:
- `index.html` di root
- `css/style.css` — satu file CSS
- `js/script.js` — satu file JavaScript
- Folder `.kiro/` untuk konfigurasi Kiro

**Hasil aktual:**
```
CodingCamp-23November26-FahriAS/
├── index.html
├── css/style.css
├── js/script.js
└── .kiro/
```

---

### TASK-02 — Kerangka HTML
**Status:** ✅ Selesai

Buat `index.html` dengan semua section yang dibutuhkan:
- `<header>` dengan judul aplikasi dan tombol tema
- Section Balance Card (`#totalBalance`)
- Section Form (`#transactionForm`)
- Section Bottom Grid (daftar + chart berdampingan)
- Section Monthly Summary
- `<footer>` dengan nama peserta

**Hasil aktual:** Semua section ada di `index.html`. Atribut aksesibilitas (`aria-label`, `role`) sudah diterapkan pada elemen interaktif dan canvas chart.

---

### TASK-03 — Koneksi Chart.js via CDN
**Status:** ✅ Selesai

Tambahkan tag `<script>` untuk Chart.js versi 4.4.0 dari `jsdelivr.net` di bagian `<head>`, sebelum `script.js` dimuat.

**Hasil aktual:**
```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
```

---

## Fase 2 — Logika Data & Local Storage

### TASK-04 — State dan Konstanta Aplikasi
**Status:** ✅ Selesai

Definisikan state global dan konstanta di awal `script.js`:
- `STORAGE_KEY = 'ebv_transactions'`
- `THEME_KEY = 'ebv_theme'`
- `CATEGORIES` array
- `CATEGORY_COLORS` object (Food, Transport, Fun)
- Variabel `transactions`, `spendingChart`, `summaryMonth`

**Hasil aktual:** Semua konstanta dan state didefinisikan di bagian 1 `script.js` dengan komentar pemisah yang jelas.

---

### TASK-05 — Fungsi Local Storage
**Status:** ✅ Selesai

Implementasikan helper untuk baca/tulis localStorage:
- `loadTransactions()` — parse JSON dari `ebv_transactions`; return `[]` jika kosong atau error
- `saveTransactions()` — stringify dan tulis ke `ebv_transactions`
- `loadTheme()` — baca `ebv_theme`; default `'light'`
- `saveTheme(theme)` — tulis ke `ebv_theme`

**Hasil aktual:** Keempat fungsi ada di bagian 3 `script.js`. `loadTransactions()` menggunakan `try/catch` untuk menangani data rusak.

---

### TASK-06 — Fungsi Init
**Status:** ✅ Selesai

Buat fungsi `init()` yang dipanggil satu kali saat halaman dimuat:
1. Panggil `applyTheme(loadTheme())` untuk memuat tema tersimpan
2. Panggil `loadTransactions()` dan simpan ke variabel `transactions`
3. Set `summaryMonth` ke tanggal 1 bulan berjalan
4. Panggil `renderAll()` untuk tampilan awal

**Hasil aktual:** Fungsi `init()` ada di bagian 17 `script.js` dan dipanggil di baris terakhir file.

---

## Fase 3 — Fitur MVP

### TASK-07 — Form Validasi dan Tambah Transaksi
**Status:** ✅ Selesai

Implementasikan:
- `clearErrors()` — hapus semua tanda error dari field dan pesan
- `validateForm()` — periksa ketiga field; tambahkan class `invalid` dan teks error jika gagal
- Event listener `submit` pada `#transactionForm`:
  - Hentikan jika validasi gagal
  - Buat objek transaksi baru dengan `generateId()` dan waktu ISO saat ini
  - `transactions.unshift(obj)` — terbaru di depan
  - `saveTransactions()` lalu `renderAll()`
  - Reset form dan hapus error

**Hasil aktual:** Implementasi lengkap di bagian 6 dan 7 `script.js`. Validasi mencakup: kosong, NaN, dan nilai ≤ 0 untuk amount.

---

### TASK-08 — Render Total Balance
**Status:** ✅ Selesai

Implementasikan `renderTotalBalance()`:
- Jumlahkan semua `t.amount` dari array `transactions`
- Tampilkan hasil di `#totalBalance` menggunakan `formatCurrency()`

Implementasikan `formatCurrency(value)`:
- Output: `$` + dua desimal + pemisah ribuan dengan koma

**Hasil aktual:** Ada di bagian 10 dan 12 `script.js`.

---

### TASK-09 — Render Daftar Transaksi
**Status:** ✅ Selesai

Implementasikan `renderTransactionList()`:
- Ambil data terurut dari `getSortedTransactions()`
- Kosongkan `#transactionList`
- Jika kosong: tampilkan `emptyStateEl`
- Jika ada data: buat `<li>` untuk setiap transaksi dengan nama, nominal, badge kategori, dan tombol Delete
- Pasang event listener Delete pada setiap tombol
- Semua teks yang dirender ke innerHTML diproses `escapeHtml()`

**Hasil aktual:** Ada di bagian 11 `script.js`. Setiap item menggunakan animasi `slideIn` via CSS.

---

### TASK-10 — Hapus Transaksi
**Status:** ✅ Selesai

Implementasikan `deleteTransaction(id)`:
- Filter `transactions` mengecualikan item dengan `id` yang cocok
- Simpan ke localStorage
- Panggil `renderAll()`

**Hasil aktual:** Ada di bagian 8 `script.js`.

---

### TASK-11 — Render Pie Chart
**Status:** ✅ Selesai

Implementasikan `getCategoryTotals(txList)` dan `renderChart()`:
- Hitung total per kategori dari seluruh `transactions`
- Jika tidak ada data: tampilkan `#chartEmpty`, destroy instance chart
- Jika ada data: sembunyikan `#chartEmpty`
  - Jika instance sudah ada: update `.data` dan `.options` lalu `.update()`
  - Jika belum ada: `new Chart(canvas, config)` dengan tipe `'pie'`
- Tooltip menampilkan nominal dan persentase
- Legenda di bawah chart dengan `usePointStyle: true`
- Warna legend menyesuaikan tema aktif

**Hasil aktual:** Ada di bagian 13 `script.js`.

---

## Fase 4 — Fitur Optional

### TASK-12 — Monthly Summary + Navigasi Bulan
**Status:** ✅ Selesai *(Optional Challenge #1)*

Implementasikan:
- `getMonthKey(date)` — mengubah ISO date ke `"YYYY-MM"`
- `renderMonthlySummary()`:
  - Filter transaksi yang `getMonthKey(t.date) === getMonthKey(summaryMonth)`
  - Render baris per kategori dengan total nominal
  - Render baris "Total Spending" di bawah
  - Jika kosong: tampilkan teks tidak ada data
- Event listener `#prevMonth`: kurangi bulan dari `summaryMonth`, render ulang
- Event listener `#nextMonth`: tambah bulan ke `summaryMonth`, render ulang
- Label bulan diformat: `"Nama_Bulan YYYY"`

**Hasil aktual:** Ada di bagian 14 `script.js`. Navigasi bulan menggunakan `Date.setMonth()` pada objek `summaryMonth`.

---

### TASK-13 — Sort Transaksi
**Status:** ✅ Selesai *(Optional Challenge #2)*

Implementasikan `getSortedTransactions()`:
- Buat salinan array `transactions` (tidak mutasi state asli)
- Switch berdasarkan `sortSelect.value`:
  - `default` — urutan asli (terbaru di atas dari `unshift`)
  - `amount-asc` — sort by `a.amount - b.amount`
  - `amount-desc` — sort by `b.amount - a.amount`
  - `category-az` — sort by `a.category.localeCompare(b.category)`
  - `category-za` — sort by `b.category.localeCompare(a.category)`
- Event listener `change` pada `#sortSelect` memanggil `renderTransactionList()`

**Hasil aktual:** Ada di bagian 9 `script.js`. Sort hanya memengaruhi tampilan, tidak mengubah `transactions` di memori atau localStorage.

---

### TASK-14 — Dark/Light Mode Toggle
**Status:** ✅ Selesai *(Optional Challenge #3)*

Implementasikan:
- `applyTheme(theme)`:
  - Set `document.documentElement.setAttribute('data-theme', theme)`
  - Perbarui ikon: 🌙 untuk light, ☀️ untuk dark
  - Jika chart ada: panggil `renderChart()` untuk memperbarui warna legenda
- `toggleTheme()`:
  - Baca atribut `data-theme` aktif
  - Tukar ke nilai lawannya
  - Panggil `applyTheme()` dan `saveTheme()`
- Event listener `click` pada `#themeToggle`

**Hasil aktual:** Ada di bagian 4 `script.js`. Semua perubahan warna tema ditangani oleh CSS custom properties; JavaScript hanya menukar satu atribut.

---

### TASK-15 — Kategori Kustom
**Status:** ⬜ Tidak Diimplementasikan *(Optional Challenge — Tidak Dipilih)*

Fitur ini memungkinkan pengguna menambahkan kategori sendiri selain Food, Transport, dan Fun. Tidak dipilih sebagai bagian dari 3 optional challenge yang diimplementasikan.

Catatan: Di `index.html` terdapat `<option id="customCategoryOption" style="display:none;">Custom</option>` sebagai placeholder yang sengaja disembunyikan. Opsi ini tidak memiliki logika JavaScript dan tidak aktif.

---

### TASK-16 — Highlight Pengeluaran di Atas Limit
**Status:** ⬜ Tidak Diimplementasikan *(Optional Challenge — Tidak Dipilih)*

Fitur ini memungkinkan pengguna menetapkan batas pengeluaran dan menyorot transaksi yang melebihi batas tersebut. Tidak dipilih sebagai bagian dari 3 optional challenge yang diimplementasikan.

---

## Fase 5 — Styling & Responsivitas

### TASK-17 — CSS Dasar dan Sistem Tema
**Status:** ✅ Selesai

Implementasikan di `style.css`:
- CSS custom properties untuk seluruh warna, shadow, border-radius, dan transisi
- Dua set nilai: `:root` (light) dan `[data-theme="dark"]` (dark)
- CSS reset (`box-sizing`, margin, padding nol)
- Tipografi dasar: `font-family`, `line-height`, warna teks

**Hasil aktual:** 23 custom property didefinisikan di `:root`, semuanya di-override di `[data-theme="dark"]`.

---

### TASK-18 — Layout Header dan Container
**Status:** ✅ Selesai

Implementasikan:
- `.app-header` — sticky, flex, justify space-between, border-bottom, shadow
- `.container` — max-width 900px, margin auto, flex column, gap antar card
- `.btn-theme` — bulat, hover dengan rotasi dan scale

**Hasil aktual:** Header sticky agar tombol tema dan judul selalu terlihat saat scroll.

---

### TASK-19 — Card dan Form Styling
**Status:** ✅ Selesai

Implementasikan:
- `.card` — background, border, border-radius besar, shadow, transisi tema
- `.balance-card` — teks tengah, font besar untuk nominal
- `.form-group` — flex column, label kecil, input dengan focus ring
- State `.invalid` pada input — border merah, shadow merah samar
- `.btn-primary` — warna aksen, hover naik + shadow
- `.btn-danger` — merah, kecil, hover scale

**Hasil aktual:** Semua komponen form dan card sudah ada di `style.css`.

---

### TASK-20 — Daftar Transaksi dan Responsivitas
**Status:** ✅ Selesai

Implementasikan:
- `.bottom-grid` — CSS Grid dua kolom, gap 1.2rem
- Media query `@media (max-width: 640px)` → satu kolom
- `.transaction-list` — flex column, max-height, overflow-y scroll, custom scrollbar
- `.transaction-item` — flex, justify space-between, animasi `slideIn`
- Badge `.transaction-category` dengan warna per kategori (light dan dark)

**Hasil aktual:** Responsif di semua ukuran layar. Scrollbar custom hanya terlihat di browser berbasis WebKit.

---

### TASK-21 — Monthly Summary Styling
**Status:** ✅ Selesai

Implementasikan:
- `.summary-header` — flex, space-between, responsive wrap
- `.month-nav` dan `.btn-nav` — tombol navigasi kecil dengan hover aksen
- `.summary-row` — flex, space-between, background card-hover
- `.summary-total-row` — border-top tebal, font lebih besar, warna balance

**Hasil aktual:** Semua kelas tersedia di `style.css`.

---

## Ringkasan Akhir

| Fase | Task | Status |
|------|------|--------|
| 1 — Fondasi | TASK-01 s/d TASK-03 | ✅ 3/3 Selesai |
| 2 — Data & Storage | TASK-04 s/d TASK-06 | ✅ 3/3 Selesai |
| 3 — MVP | TASK-07 s/d TASK-11 | ✅ 5/5 Selesai |
| 4 — Optional | TASK-12 s/d TASK-16 | ✅ 3/3 Dipilih Selesai, ⬜ 2 Tidak Dipilih |
| 5 — Styling | TASK-17 s/d TASK-21 | ✅ 5/5 Selesai |
| **Total** | **21 task** | **✅ 19 Selesai, ⬜ 2 Tidak Dipilih** |
