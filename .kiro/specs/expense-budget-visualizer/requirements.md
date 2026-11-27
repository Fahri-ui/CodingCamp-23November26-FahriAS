
# Requirements — Expense & Budget Visualizer

## Informasi Proyek

| Atribut        | Nilai                                      |
|----------------|--------------------------------------------|
| Nama Proyek    | Expense & Budget Visualizer                |
| Peserta        | FahriAS                                    |
| Batch          | CodingCamp 23 November 2026                |
| Repositori     | CodingCamp-23November26-FahriAS            |
| Platform Target| Browser modern (Chrome, Firefox, Edge, Safari) |

---

## 1. Kebutuhan Fungsional

### FR-01 — Form Tambah Transaksi
- Formulir memiliki tiga field: **Item Name**, **Amount**, dan **Category**.
- Field **Item Name** menerima teks bebas; tidak boleh kosong.
- Field **Amount** menerima angka desimal positif (lebih dari 0); tidak boleh kosong atau nol.
- Field **Category** adalah dropdown dengan pilihan: `Food`, `Transport`, `Fun`.
- Tombol **Add Transaction** mengirimkan formulir dan menambahkan data ke daftar.
- Setelah berhasil disimpan, seluruh field direset ke kondisi kosong.

### FR-02 — Validasi Input
- Validasi dijalankan saat formulir disubmit sebelum data disimpan.
- Jika **Item Name** kosong → tampilkan pesan: *"Item name is required."*
- Jika **Amount** kosong, bukan angka, atau ≤ 0 → tampilkan pesan: *"Enter a valid amount greater than 0."*
- Jika **Category** belum dipilih → tampilkan pesan: *"Please select a category."*
- Field yang tidak valid diberi highlight border merah.
- Pesan error dihapus saat validasi berikutnya berjalan.

### FR-03 — Daftar Transaksi
- Semua transaksi ditampilkan dalam daftar yang dapat di-scroll (max-height 340px).
- Setiap item menampilkan: nama transaksi, nominal (format mata uang), dan label kategori berwarna.
- Item terbaru muncul di posisi teratas (urutan default).
- Jika belum ada transaksi, tampilkan teks: *"No transactions yet. Add one above!"*
- Setiap item memiliki tombol **Delete** untuk menghapus transaksi tersebut.

### FR-04 — Hapus Transaksi
- Tombol Delete pada setiap item menghapus transaksi dari daftar dan dari localStorage.
- Total Balance, pie chart, dan Monthly Summary diperbarui secara otomatis setelah penghapusan.

### FR-05 — Total Balance
- Total Balance ditampilkan di bagian paling atas halaman di dalam card terpisah.
- Nilainya adalah jumlah semua nominal transaksi yang tersimpan.
- Format tampilan: `$X,XXX.XX` (dua desimal, pemisah ribuan dengan koma).
- Diperbarui secara otomatis setiap kali transaksi ditambah atau dihapus.

### FR-06 — Visualisasi Pie Chart
- Pie chart menampilkan distribusi pengeluaran berdasarkan kategori.
- Warna tiap kategori konsisten: Food = `#2ec4b6`, Transport = `#4361ee`, Fun = `#ff9f1c`.
- Tooltip menampilkan nama kategori, nominal, dan persentase dari total.
- Legenda kategori ditampilkan di bawah chart dengan gaya titik berwarna.
- Jika belum ada transaksi, chart tidak ditampilkan dan diganti teks: *"Add transactions to see the chart."*
- Chart diperbarui setiap kali data berubah (tambah/hapus).
- Warna border slice dan warna teks legenda menyesuaikan tema aktif (dark/light).

### FR-07 — Persistensi Data (Local Storage)
- Data transaksi disimpan di `localStorage` dengan key `ebv_transactions` dalam format JSON array.
- Data tetap tersedia setelah halaman di-refresh atau browser ditutup dan dibuka kembali.
- Preferensi tema (dark/light) disimpan di `localStorage` dengan key `ebv_theme`.
- Data hanya disimpan di sisi klien; tidak ada komunikasi ke server.

### FR-08 — Sort Transaksi *(Optional Challenge #2 — Diimplementasikan)*
- Tersedia dropdown **Sort** di header daftar transaksi dengan pilihan:
  - `Default` — urutan masuk (terbaru di atas)
  - `Amount ↑` — nominal terkecil ke terbesar
  - `Amount ↓` — nominal terbesar ke terkecil
  - `Category A–Z` — nama kategori A ke Z
  - `Category Z–A` — nama kategori Z ke A
- Sort hanya memengaruhi tampilan; urutan di localStorage tidak berubah.
- Perubahan pilihan sort langsung merender ulang daftar tanpa reload halaman.

### FR-09 — Monthly Summary *(Optional Challenge #1 — Diimplementasikan)*
- Bagian Monthly Summary menampilkan ringkasan pengeluaran per kategori untuk bulan yang dipilih.
- Navigasi bulan menggunakan tombol **‹** (bulan sebelumnya) dan **›** (bulan berikutnya).
- Label bulan yang sedang dilihat ditampilkan dalam format `Nama_Bulan YYYY` (contoh: `January 2026`).
- Tampilan default adalah bulan berjalan saat halaman dimuat.
- Setiap baris menampilkan nama kategori dan total nominal untuk bulan tersebut.
- Baris paling bawah menampilkan **Total Spending** bulan tersebut.
- Jika tidak ada transaksi pada bulan yang dipilih, tampilkan: *"No transactions for this month."*
- Monthly Summary diperbarui otomatis saat transaksi ditambah atau dihapus.

### FR-10 — Dark/Light Mode Toggle *(Optional Challenge #3 — Diimplementasikan)*
- Tombol toggle tema berada di pojok kanan header, dapat diakses di seluruh halaman.
- Ikon menampilkan 🌙 saat mode terang aktif, dan ☀️ saat mode gelap aktif.
- Pergantian tema diterapkan ke seluruh elemen halaman melalui atribut `data-theme` di `<html>`.
- Semua warna halaman, kartu, input, dan teks menyesuaikan tema melalui CSS custom properties.
- Pie chart merender ulang saat tema berganti untuk menyesuaikan warna legenda dan border.
- Preferensi tema disimpan di localStorage dan dimuat otomatis saat halaman dibuka.

---

## 2. Kebutuhan Non-Fungsional

### NFR-01 — Kesederhanaan
- Antarmuka bersih dan minimalis; tidak ada elemen yang tidak perlu.
- Alur penggunaan langsung: isi form → tambah → lihat di daftar dan chart.
- Tidak memerlukan instalasi, setup, atau akun pengguna.

### NFR-02 — Performa
- Waktu muat halaman cepat karena tidak ada dependensi server-side.
- Chart.js dimuat dari CDN (`jsdelivr.net`) secara sinkron sebelum script aplikasi.
- Semua pembaruan UI (balance, list, chart, summary) terjadi dalam satu pemanggilan `renderAll()` tanpa jeda yang terasa.

### NFR-03 — Desain Visual
- Hierarki visual jelas: Balance di atas, Form di tengah, Daftar + Chart berdampingan, Summary di bawah.
- Tipografi menggunakan sistem font `'Segoe UI', system-ui` untuk keterbacaan lintas platform.
- Responsif: layout dua kolom (Daftar + Chart) berubah menjadi satu kolom pada layar ≤ 640px.
- Animasi masuk (`slideIn`) pada setiap item transaksi baru untuk umpan balik visual yang halus.
- Warna badge kategori konsisten di seluruh komponen (daftar, chart, summary).

### NFR-04 — Keamanan
- Semua nilai yang dirender ke DOM melalui `innerHTML` diproses oleh fungsi `escapeHtml()` untuk mencegah XSS.
- Data hanya disimpan secara lokal; tidak ada transmisi data ke pihak ketiga.

### NFR-05 — Kompatibilitas Browser
- Kompatibel dengan Chrome, Firefox, Edge, dan Safari versi modern.
- Dapat digunakan sebagai halaman web biasa (standalone) maupun browser extension.

---

## 3. Ringkasan Status Fitur

| Kode  | Fitur                            | Kategori         | Status           |
|-------|----------------------------------|------------------|------------------|
| FR-01 | Form tambah transaksi            | MVP              | ✅ Selesai        |
| FR-02 | Validasi input                   | MVP              | ✅ Selesai        |
| FR-03 | Daftar transaksi (scrollable)    | MVP              | ✅ Selesai        |
| FR-04 | Hapus transaksi                  | MVP              | ✅ Selesai        |
| FR-05 | Total Balance otomatis           | MVP              | ✅ Selesai        |
| FR-06 | Pie chart per kategori           | MVP              | ✅ Selesai        |
| FR-07 | Persistensi Local Storage        | MVP              | ✅ Selesai        |
| FR-08 | Sort transaksi                   | Optional (Pilih 2) | ✅ Selesai      |
| FR-09 | Monthly Summary + navigasi bulan | Optional (Pilih 1) | ✅ Selesai      |
| FR-10 | Dark/Light Mode Toggle           | Optional (Pilih 3) | ✅ Selesai      |
| —     | Kategori kustom (tambah sendiri) | Optional (Tidak dipilih) | ⬜ Tidak diimplementasikan |
| —     | Highlight pengeluaran di atas limit | Optional (Tidak dipilih) | ⬜ Tidak diimplementasikan |
