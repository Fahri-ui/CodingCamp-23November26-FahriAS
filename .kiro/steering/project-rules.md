# Aturan Proyek — Expense & Budget Visualizer

Dokumen ini adalah panduan utama untuk seluruh pengembangan proyek. Setiap kontributor dan asisten AI **wajib** mematuhi seluruh aturan berikut tanpa pengecualian.

---

## 1. Teknologi yang Diizinkan

### BOLEH digunakan:

| Teknologi | Peran | Keterangan |
|-----------|-------|------------|
| HTML5 | Struktur halaman | Semua markup di `index.html` |
| CSS3 | Styling dan tema | Satu file: `css/style.css` |
| Vanilla JavaScript | Seluruh logika aplikasi | Satu file: `js/script.js` |
| Browser Local Storage API | Penyimpanan data | Bagian dari Web API standar |
| Chart.js v4.4.0 | Visualisasi pie chart | Hanya via CDN `jsdelivr.net` |

### DILARANG digunakan:

- **Framework JavaScript:** React, Vue, Angular, Next.js, Nuxt, Svelte, atau framework lainnya.
- **Package manager:** npm, npx, Yarn, pnpm, Bun, atau sejenisnya.
- **Build tools:** Vite, Webpack, Parcel, Rollup, esbuild, atau sejenisnya.
- **Bahasa transpilasi:** TypeScript, CoffeeScript, Sass, Less, atau sejenisnya.
- **Backend atau server:** Node.js, Express, Fastify, Python Flask, atau sejenisnya.
- **Database eksternal:** Firebase, Supabase, MongoDB, atau sejenisnya.
- **Library CSS:** Tailwind, Bootstrap, Material UI, atau sejenisnya.
- **Library JS lain:** jQuery, Lodash, Axios, atau library selain Chart.js.

> **Prinsip:** Jika teknologi tersebut memerlukan instalasi (`npm install`) atau proses build, teknologi itu **tidak diizinkan**.

---

## 2. Struktur Folder

```
CodingCamp-23November26-FahriAS/
├── index.html              ← Wajib ada, satu-satunya file HTML
├── css/
│   └── style.css           ← Tepat satu file CSS
├── js/
│   └── script.js           ← Tepat satu file JavaScript
└── .kiro/                  ← Wajib dipertahankan, jangan dihapus
    ├── specs/
    │   └── expense-budget-visualizer/
    │       ├── requirements.md
    │       ├── design.md
    │       └── tasks.md
    └── steering/
        └── project-rules.md
```

### Aturan Folder yang Ketat:

- Hanya **satu file CSS** di dalam `css/`. Jangan membuat `css/theme.css`, `css/mobile.css`, atau file CSS lain.
- Hanya **satu file JavaScript** di dalam `js/`. Jangan membuat file JS tambahan.
- Jangan membuat subfolder tambahan di luar struktur di atas.
- Folder `.kiro/` dan seluruh isinya **tidak boleh dihapus atau dipindahkan**.
- Jangan membuat `package.json`, `node_modules/`, `.env`, atau file konfigurasi build apapun.

---

## 3. Penyimpanan Data

- Gunakan **Browser Local Storage API** untuk semua data yang perlu disimpan.
- Key localStorage yang digunakan:
  - `ebv_transactions` — menyimpan array transaksi dalam format JSON
  - `ebv_theme` — menyimpan preferensi tema (`"light"` atau `"dark"`)
- Data hanya boleh disimpan di **sisi klien (browser pengguna)**.
- Tidak boleh mengirim data ke server eksternal, API, atau layanan pihak ketiga.
- Tidak boleh menggunakan `sessionStorage`, `IndexedDB`, atau cookie sebagai pengganti localStorage tanpa persetujuan eksplisit.

---

## 4. Fitur Wajib (MVP)

Seluruh fitur berikut harus berfungsi dan tidak boleh dihapus:

| # | Fitur | Deskripsi Singkat |
|---|-------|-------------------|
| 1 | Form tambah transaksi | Field: Item Name, Amount, Category |
| 2 | Validasi input | Semua field wajib diisi, amount > 0 |
| 3 | Daftar transaksi | Scrollable, tampilkan nama/nominal/kategori |
| 4 | Hapus transaksi | Tombol Delete per item |
| 5 | Total Balance | Jumlah semua transaksi, diperbarui otomatis |
| 6 | Pie chart kategori | Menggunakan Chart.js, diperbarui otomatis |
| 7 | Persistensi data | Tersimpan di localStorage, tahan refresh |

---

## 5. Fitur Optional yang Diimplementasikan

Tiga fitur berikut **sudah diimplementasikan** dan harus tetap berfungsi:

| # | Fitur | Keterangan |
|---|-------|-----------|
| 1 | Monthly Summary | Ringkasan bulanan dengan navigasi bulan |
| 2 | Sort transaksi | By amount (↑↓) dan category (A–Z / Z–A) |
| 3 | Dark/Light Mode Toggle | Persisten via localStorage |

**Dua fitur optional yang tidak diimplementasikan:**
- Kategori kustom (tambah sendiri) — tidak dipilih
- Highlight pengeluaran di atas limit — tidak dipilih

---

## 6. Standar Kode

### HTML:
- Gunakan HTML5 semantik (`<header>`, `<main>`, `<section>`, `<footer>`).
- Tambahkan atribut aksesibilitas (`aria-label`, `role`) pada elemen interaktif dan canvas.
- Hindari inline style kecuali untuk kondisi yang dikendalikan JavaScript secara dinamis.

### CSS:
- Gunakan CSS custom properties (variabel) untuk warna, shadow, dan radius — jangan hard-code nilai berulang.
- Dua set tema harus didefinisikan di `:root` (light) dan `[data-theme="dark"]` (dark).
- Responsif mobile menggunakan media query, bukan framework CSS.
- Jangan gunakan `!important` kecuali benar-benar diperlukan.

### JavaScript:
- Gunakan `'use strict';` di awal file.
- Semua teks dari input pengguna yang dimasukkan ke `innerHTML` **wajib** diproses oleh `escapeHtml()` untuk mencegah XSS.
- Jangan mutasi array state langsung; gunakan `.filter()` dan spread `[...arr]` untuk operasi yang menghasilkan array baru.
- Semua DOM reference diambil satu kali di awal file menggunakan `document.getElementById()`.
- Hindari `var`; gunakan `const` dan `let`.

---

## 7. Aturan Pengembangan dengan Bantuan AI

Panduan ini berlaku untuk asisten AI (termasuk Kiro) yang membantu pengembangan proyek:

### Wajib dilakukan:
- Baca dan pahami aturan ini sebelum membuat perubahan apapun.
- Patuhi seluruh ketentuan teknologi, folder, dan fitur.
- Jelaskan setiap perubahan file dan fungsi secara singkat sebelum atau sesudah mengeksekusi.
- Kerjakan perubahan secara bertahap, satu bagian dalam satu waktu.
- Verifikasi bahwa perubahan tidak merusak fitur yang sudah berjalan.

### Dilarang dilakukan:
- Menambahkan teknologi, library, atau dependensi di luar daftar yang diizinkan — meskipun dianggap lebih modern atau lebih mudah.
- Mengubah struktur folder atau membuat file tambahan tanpa persetujuan eksplisit.
- Menghapus atau menimpa kode yang sudah ada tanpa persetujuan.
- Menambahkan fitur yang tidak ada di requirement tanpa persetujuan.
- Memulai refactor atau restrukturisasi kode secara mandiri.
- Menjalankan `npm`, `npx`, `yarn`, atau perintah instalasi apapun.

### Jika ada instruksi yang berpotensi melanggar aturan:
Jangan langsung eksekusi. Jelaskan terlebih dahulu potensi pelanggarannya, lalu minta konfirmasi sebelum melanjutkan.

---

## 8. Deployment

- Kode dipublikasikan menggunakan **GitHub Pages** (static hosting).
- Tidak ada langkah build yang diperlukan — semua file langsung dapat diakses browser.
- Pastikan path asset relatif (`css/style.css`, `js/script.js`) benar agar berfungsi di GitHub Pages.
- Folder `.kiro/` harus ikut ter-commit ke repositori GitHub.
