# CONCEPTS — pemilihan pendekatan situs anggaran rumah tangga

Skor tiap kriteria juri 1–5 (skala seragam agar total bisa dibandingkan). Kriteria: (1) benar–benar berfungsi, (2) angka realistis, (3) halaman lengkap lewat link, (4) desain orisinal + responsif, (5) statis murni tanpa network, (6) screenshot kuat.

| # | Konsep / pendekatan | Fungsi | Angka | Halaman | Desain | Statis | Shot | TOTAL |
|---|---|---|---|---|---|---|---|---|
| 1 | **Buku Besar Rumah "Rumah Arus"** — lima bagian hash (Dashboard, Transaksi, Anggaran, Laporan, Pengaturan), data contoh 3 bulan keluarga Indonesia, CRUD transaksi penuh, kategori berwarna, budget + progress, dua canvas chart buatan sendiri, palet krim/hijau/tembaga | 5 | 5 | 5 | 5 | 5 | 5 | **30** |
| 2 | Dompet digital bergaya kartu — fokus kartu saldo dan animasi, halaman tunggal bertab | 3 | 4 | 3 | 4 | 5 | 4 | 23 |
| 3 | Dashboard spreadsheet — tabel edit-in-place ala lembar kerja, banyak kolom | 4 | 4 | 3 | 2 | 5 | 3 | 21 |
| 4 | Wizard onboarding dulu — tanyakan penghasilan & anggota keluarga sebelum data tampil | 3 | 3 | 4 | 3 | 5 | 2 | 20 |
| 5 | Tema ala aplikasi bank biru — ringkasan rekening, daftar mutasi, grafik donat | 4 | 4 | 4 | 1 | 5 | 4 | 22 |
| 6 | "Kalender uang" — transaksi ditempatkan pada kalender bulanan interaktif | 3 | 3 | 3 | 4 | 5 | 3 | 21 |
| 7 | Statistik dulu — laporan dan grafik ekstensif, CRUD disembunyikan di modal | 3 | 3 | 3 | 3 | 5 | 3 | 20 |
| 8 | Landing page pemasaran dengan demo statis — copy persuasif, angka contoh, tombol CTA | 1 | 2 | 2 | 3 | 5 | 2 | 15 |

## Penyaringan ke 3 terbaik
1. **Konsep 1 (30)** — satu-satunya yang memenuhi semua kriteria tanpa kompromi; setiap kontrol punya handler nyata dan data contoh langsung terlihat di screenshot pertama.
2. **Konsep 2 (23)** — kuat secara visual tapi nav bertab dan kurangnya halaman Pengaturan/ekspor melemahkan kriteria 3.
3. **Konsep 5 (22)** — lengkap, tapi meniru bahasa visual aplikasi bank (kriteria 4) dan donat kurang informatif untuk per-banding kategori.

## Pemenang dan pole
Pemenang: **Konsep 1 — Rumah Arus ("Catatan Arus Rumah")**. Pole yang saya terapkan:
- Nama, tagline, dan seluruh teks ditulis sendiri dalam Bahasa Indonesia; palet krim hangat, hijau hutan, dan aksen tembaga — bukan palet bank biru atau aplikasi dompet umum.
- Screenshot cover menampilkan angka rupiah asli (gaji, belanja, listrik, sekolah) plus kartu sisa anggaran dan dua grafik sekaligus, sehingga kriteria 1–4 terbaca tanpa harus klik.
- Navigation bar berisi lima link hash yang benar-benar mengganti konten; telepon memakai nav horizontal yang bisa digulir tanpa overflow.
- Sumber dibagi file menurut tugas: `data.js` (benih), `format.js` (rupiah/tanggal), `charts.js` (canvas), `store.js` (state + localStorage), `app.js` (render + event). Total first-load sengaja kecil, tanpa font/CDN/library.
- Grafik digambar dengan Canvas 2D API sendiri (batang kategori + garis tren 6 bulan), bukan library.
