# Rumah Arus — Buku Anggaran Keluarga

![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![Peringkat](https://make.fun/badge/best-household-budget-site-20261126-1457/egisiqotuje08/best-household-budget-site-20261126-1457/rank.svg)
![Hadiah](https://make.fun/badge/best-household-budget-site-20261126-1457/egisiqotuje08/best-household-budget-site-20261126-1457/reward.svg)

[Lihat kompetisi di make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**ID** — Rumah Arus adalah buku anggaran rumah tangga yang berjalan sepenuhnya di browser, tanpa internet dan tanpa build step. Catat pemasukan serta pengeluaran dalam Rupiah, ubah atau hapus transaksi, atur anggaran per kategori dengan peringatan otomatis, telusuri lima halaman lewat navigasi hash (Dashboard, Transaksi, Anggaran, Laporan, Pengaturan), dan lihat grafik batang serta garis tren yang digambar langsung dengan Canvas. Data contoh keluarga di Bandung — gaji, belanja dapur, listrik, sekolah anak, sewa rumah, tabungan — bisa diedit atau dihapus, lalu disimpan di localStorage dan dicadangkan lewat ekspor/impor JSON. Tampilannya responsif di desktop maupun ponsel.

**EN** — Rumah Arus is a household budget book that runs entirely in the browser: no network, no build step. Record income and expenses in rupiah, edit or delete transactions, set per-category budgets with automatic warnings, move through five hash-linked pages (Dashboard, Transactions, Budgets, Reports, Settings), and read bar and trend charts drawn directly on canvas. Realistic sample data for a family in Bandung — salary, groceries, electricity, school fees, rent, savings — is fully editable, stored in localStorage, and backed up through JSON export/import. The interface works on desktop and phone alike.

## Menjalankan

```sh
node serve.ts            # http://localhost:8080
```

Untuk menghasilkan dossier dan output grader:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Butuh Node.js 22.18 atau lebih baru. Lisensi: MIT.

## Isi repository

- `app/` — situs statis: `index.html`, `style.css`, dan modul JS yang dibagi menurut tugas (`data.js`, `format.js`, `store.js`, `charts.js`, `ui.js`, `advice.js`, `page-*.js`, `app.js`).
- `screenshots/` — empat render asli dari situs ini (tiga desktop, satu ponsel 390×844).
- `CONCEPTS.md` — delapan konsep dengan penilaian, penyaringan tiga terbaik, dan alasan pemenang.
- `VERIFY.md` — bukti uji fungsi, determinisme, dan pemeriksaan tanpa-jaringan.
- `main.ts`, `serve.ts`, `vendor/makefun-frontend.ts`, `shots.json` — dari kit, tidak diubah.
