// Entry Rumah Arus: buku anggaran keluarga yang hidup sebagai berkas statis di app/, dan program ini yang menyerahkannya
// ke meja juri — menyalin situs beserta tangkapan layarnya ke direktori keluaran, lalu menulis dossier.json yang dibaca
// penilai: ukuran muat pertama, isi berkas sumber, dan keempat gambar yang menjadi sampul serta bukti tampilan.
//
// Program ini sengaja kurus. Node 22, pustaka standar saja, tanpa build dan tanpa dependensi: tiga langkah, satu berkas
// keluaran, tidak ada keadaan yang disimpan di antara keduanya. Semua angka dossier dihitung oleh pustaka vendored di
// vendor/makefun-frontend.ts — berkas itu milik panitia dan tidak boleh disentuh, karena salinan mereka yang menilai
// hasil kita dan kedua sisi harus menghasilkan byte yang sama persis.
//
// Menjalankan di luar wadah penilai: MAKEFUN_OUTPUT_DIR menggantikan /output.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Untuk melihat situsnya sendiri: `node serve.ts`, lalu buka http://localhost:8080.

import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import type { DossierCaps } from './vendor/makefun-frontend.ts';

/** Tempat berkas ini sendiri berada: app/ dan screenshots/ dicari di sebelahnya, bukan di direktori kerja. */
const ENTRY_DIR = dirname(fileURLToPath(import.meta.url));

/** Direktori keluaran: pilihan penilai bila diset, /output bila tidak. */
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/**
 * Batas yang dipegang panitia (reference/gate.json). Hanya text_max_bytes yang membentuk isi dossier; tiga sisanya
 * tidak mengubah satu byte pun, tetapi membuat program ini menolak entry yang juga akan ditolak penilai — lebih baik
 * gagal di sini, dengan pesan yang jelas, daripada setelah diunggah.
 */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

/** Folder yang harus ada di samping program sebelum apa pun disalin. */
const REQUIRED = ['app', 'screenshots'] as const;

/** Folder yang disalin apa adanya ke direktori keluaran. */
const COPIED = ['app', 'screenshots'] as const;

/** Berkas ringkasan yang ditulis program ini ke direktori keluaran, sesudah penyalinan. */
const DOSSIER = 'dossier.json';

/** Memastikan folder sumber ada dan memang folder; pesan galatnya menyebut apa yang hilang dan di mana dicari. */
function requireSourceFolder(name: string): string {
  const from = join(ENTRY_DIR, name);
  if (!existsSync(from)) throw new Error(`${name}/ tidak ditemukan di ${ENTRY_DIR}: entry butuh folder itu di sebelah main.ts`);
  if (!statSync(from).isDirectory()) throw new Error(`${from} bukan folder: entry menyerahkan ${name}/ sebagai folder`);
  return from;
}

/**
 * Menyalin satu folder sumber ke direktori keluaran.
 */
function copyFolder(name: string): void {
  cpSync(requireSourceFolder(name), join(OUTPUT_DIR, name), { recursive: true });
}

/**
 * Menyiapkan direktori keluaran: dibuat bila belum ada, lalu tiga nama milik entry ini dibuang dari isi sebelumnya —
 * app/, screenshots/ dan dossier.json. Dengan begitu satu run meninggalkan tepat tiga nama itu (berkas yang sudah
 * dihapus dari sumber tidak tertinggal dan ikut terhitung), dan run yang gagal di tengah jalan tidak meninggalkan
 * dossier lama yang tampak sah padahal tidak cocok lagi dengan isi app/.
 */
function prepareOutput(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const name of [...COPIED, DOSSIER]) rmSync(join(OUTPUT_DIR, name), { recursive: true, force: true });
}

/** Menulis dossier.json dari isi direktori keluaran — sesudah penyalinan, bukan dari folder sumber. */
function writeDossier(): number {
  const bytes = buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, DOSSIER), bytes);
  return bytes.length;
}

function main(): void {
  for (const name of REQUIRED) requireSourceFolder(name);
  prepareOutput();
  for (const name of COPIED) copyFolder(name);
  const written = writeDossier();
  console.log(`Rumah Arus: ${OUTPUT_DIR} siap — ${DOSSIER} ${written} byte.`);
}

try {
  main();
} catch (error) {
  console.error(`main.ts: ${(error as Error).message}`);
  process.exitCode = 1;
}
