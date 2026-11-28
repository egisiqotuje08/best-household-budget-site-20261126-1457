# VERIFY.md — bukti pengujian Rumah Arus

Semua pengujian dijalankan pada 28 November 2026 di repo `/home/agentuser/housebudget/repo`, Node 22, Chromium headless asli (`/tmp/chrome-rt/chrome`, Playwright Python dari `/usr/bin/python3`), dengan `node serve.ts --port 8099`.

## A. Uji fungsi di browser (headless Chromium, klik sungguhan)

Skrip penguji: klik tombol → isi kolom → kirim form → baca angka di layar, bukan sekadar memanggil API internal.

| No | Tindakan yang diuji | Hasil teramati | Lulus |
|---|---|---|---|
| 1 | Buka `#/dashboard` | “Arus uang November 2026”; kartu Pemasukan **Rp 15.750.000**, Pengeluaran **Rp 11.443.000**, Sisa **Rp 4.307.000**, Tingkat menabung **27%**; dua kanvas tergambar | ✅ |
| 2 | Klik “Catat transaksi”, isi Rp 250.000 kategori Belanja dapur, simpan | Pengeluaran berubah **Rp 11.443.000 → Rp 11.693.000**; jumlah transaksi **61 → 62** | ✅ |
| 3 | Cari “Uji tambah” di halaman Transaksi | Tepat **1 baris** cocok (dari 17 baris) | ✅ |
| 4 | Klik edit pada baris itu, ubah jadi Rp 400.000, simpan | Baris berubah menjadi **−Rp 400.000** dengan catatan tetap | ✅ |
| 5 | Klik hapus → konfirmasi “Ya, hapus” | Jumlah transaksi kembali **61**, pengeluaran kembali **Rp 11.443.000** | ✅ |
| 6 | Klik tombol bulan sebelumnya | Menjadi **Oktober 2026**, pemasukan **Rp 15.300.000**, pengeluaran **Rp 10.905.000** (angka benar-benar berubah) | ✅ |
| 7 | Klik bulan berikutnya | Kembali **November 2026** dengan angka semula | ✅ |
| 8 | Ubah anggaran “Belanja dapur” menjadi 3.000.000 dan tekan Enter | Total anggaran **Rp 12.600.000 → Rp 12.800.000** | ✅ |
| 9 | Halaman Pengaturan → “Reset ke contoh” → konfirmasi | Jumlah transaksi kembali 61 dan anggaran kembali ke nilai contoh | ✅ |
| 10 | Impor/ekspor JSON | **Ekspor:** tombol mengunduh `rumah-arus-2026-11.json` (9.876 byte; 61 transaksi + anggaran + pengaturan). **Impor valid:** 2 transaksi dari berkas uji → layar transaksi dan dashboard menampilkan “Keluarga Uji Impor”, Rp 9.000.000 / Rp 250.000, dengan pesan sukses. **Impor rusak:** pesan “Gagal: Berkas bukan data Rumah Arus yang valid.” dan data lama tidak berubah | ✅ |
| 11 | Navigasi lima link hash | Dashboard, Transaksi, Anggaran, Laporan, Pengaturan semuanya merender `<h1>` dan panel berbeda; `aria-current` mengikuti rute aktif | ✅ |
| 12 | Grafik canvas | `chart-categories`, `chart-trend`, `report-trend`, `report-cats` semuanya terisi (>90% piksel bukan putih pada sampel 300×300) | ✅ |
| 13 | Saran otomatis di Laporan | 5 saran berisi angka yang dihitung dari data (rasio kebutuhan, tabungan, kenaikan pengeluaran, kategori over-budget, rata-rata sisa) | ✅ |
| 14 | Semua rute desktop 1280×800 dan ponsel 390×844 | `document.scrollWidth === clientWidth` (tidak ada overflow horizontal); nav ponsel muat semua 5 link tanpa digulir | ✅ |
| 15 | Error konsol / resource gagal | Nol error JS, nol respons HTTP ≥400 setelah favicon lokal ditambahkan | ✅ |

Catatan perbaikan yang ditemukan uji: `step="500"` pada kolom jumlah membuat 250.000 ditolak validasi HTML (tombol simpan diam); diubah ke `step="1"`. Kanvas juga tumbuh tiap render karena tinggi dibaca dari `clientHeight` setelah DPR scaling; diubah memakai atribut `height` tetap.

## B. Deterministik — dua run ke direktori berbeda

Perintah (dijalankan setelah semua file final):

```sh
rm -rf /tmp/ra-run-a /tmp/ra-run-b
mkdir -p /tmp/ra-run-a /tmp/ra-run-b
MAKEFUN_OUTPUT_DIR=/tmp/ra-run-a node main.ts
MAKEFUN_OUTPUT_DIR=/tmp/ra-run-b node main.ts
sha256sum /tmp/ra-run-*/dossier.json
diff -r /tmp/ra-run-a/app /tmp/ra-run-b/app
diff -r /tmp/ra-run-a/screenshots /tmp/ra-run-b/screenshots
```

Hasil (file final):

```
65b6d5cc83988540ddd7e0f297109c9a61c4764c9309ea2fa2b1662b9c4bfddb  /tmp/ra-run-a/dossier.json
65b6d5cc83988540ddd7e0f297109c9a61c4764c9309ea2fa2b1662b9c4bfddb  /tmp/ra-run-b/dossier.json
DIFF OK   (app/ identik, screenshots/ identik)
```

Dossier `Totals`: **first load 14 files, 30.595 bytes gzip-9 (96.192 raw); import() 0; whole app 15 files, 96.716 bytes**. Jauh di bawah batas 16 MiB / 993 entri. app/ berisi 15 file + 1 direktori = 16 entri, 96.716 byte. Dossier memuat 0 URL absolut dari source.

## C. Tanpa network request saat runtime

Pencarian seluruh file `app/`:

```sh
grep -rEn 'https?://|//cdn|@import|fetch\(|XMLHttpRequest|WebSocket|new Function|eval\(' app/
```

Hasil: tidak ada URL eksternal, tidak ada `fetch`/XHR/WebSocket, tidak ada `@import`, tidak ada `eval`/`new Function`. Satu-satunya URL absolut di dalam dossier berasal dari README/metadata repo, bukan dari file `app/`. Seluruh referensi lokal: `/style.css`, `/app.js`, `/favicon.svg`, dan 12 modul `.js` relatif — semuanya file nyata di bawah `app/`.

Uji jaringan browser: 22 request, semuanya `http://localhost:8099/...`, nol request ke origin lain (daftar URL eksternal kosong).

## D. Screenshot

Empat file JPEG asli hasil render Chromium terhadap kode situs sendiri, tanpa sunting/composite: 1280×800 untuk Dashboard, Transaksi, dan Anggaran; 390×844 untuk Dashboard ponsel; semuanya di bawah 256 KiB (116, 118, 111, 61 KiB). `shots.json` memetakan tiap file ke rute dan viewport. Isi dibaca ulang dengan OCR `tesseract`: judul, angka Rupiah, tab nav, label bilah anggaran, dan label grafik terbaca; ponsel menunjukkan tata letak dua kolom kartu dengan nav lima menu yang muat penuh. Halaman Laporan tetap ada dan dicapai lewat link di nav, tetapi tidak dijadikan screenshot tersendiri karena kuota maksimum empat file.
