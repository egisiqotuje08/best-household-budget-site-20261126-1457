// Benih data: keluarga Andi & Fitri di Bandung, dua anak sekolah, November 2026.
// Angka ini contoh yang bisa diedit atau dihapus user; rentang enam bulan memberi grafik tren sesuatu untuk diceritakan.
export const CATEGORIES = [
  { id: 'gaji',       name: 'Gaji & penghasilan',  kind: 'income',  icon: '◈', color: '#2f7d5b', budget: 0 },
  { id: 'sampingan',  name: 'Pendapatan sampingan', kind: 'income',  icon: '✦', color: '#7ba05b', budget: 0 },
  { id: 'dapur',      name: 'Belanja dapur',        kind: 'expense', icon: '▤', color: '#c8623a', budget: 2800000 },
  { id: 'listrik',    name: 'Listrik & air',        kind: 'expense', icon: '⌁', color: '#c99a2e', budget: 700000 },
  { id: 'sekolah',    name: 'Sekolah anak',         kind: 'expense', icon: '▣', color: '#3d6b8e', budget: 1500000 },
  { id: 'transport',  name: 'Transportasi',         kind: 'expense', icon: '➜', color: '#6f5a9e', budget: 900000 },
  { id: 'rumah',      name: 'Perumahan',            kind: 'expense', icon: '⌂', color: '#a85f46', budget: 3600000 },
  { id: 'kesehatan',  name: 'Kesehatan',            kind: 'expense', icon: '✚', color: '#b5506a', budget: 600000 },
  { id: 'tabungan',   name: 'Tabungan & investasi', kind: 'expense', icon: '▥', color: '#4a8a80', budget: 2000000 },
  { id: 'lain',       name: 'Lain-lain',            kind: 'expense', icon: '◌', color: '#7d7d73', budget: 500000 },
];

// [tanggal, kategori, jumlah, catatan] — catatan ditulis seperti orang benar-benar mencatat.
const ROWS = [
  // November 2026 — bulan berjalan
  ['2026-11-01', 'gaji',       14500000, 'Gaji pokok Andi — transfer BCA'],
  ['2026-11-03', 'sampingan',   1250000, 'Desain poster untuk koperasi'],
  ['2026-11-02', 'rumah',       3500000, 'Sewa rumah kontrakan — Bu Sari'],
  ['2026-11-04', 'dapur',        685000, 'Belanja mingguan di Pasar Kosambi'],
  ['2026-11-06', 'listrik',      438000, 'Token listrik PLN 500 ribu'],
  ['2026-11-07', 'transport',    325000, 'Bensin motor dan parkir'],
  ['2026-11-09', 'sekolah',     1200000, 'SPP SMA Negeri 8 bulan November'],
  ['2026-11-10', 'dapur',        512000, 'Belanja harian groceries'],
  ['2026-11-12', 'kesehatan',    285000, 'Obat dan vitamin anak'],
  ['2026-11-14', 'dapur',        745000, 'Belanja mingguan + ikan segar'],
  ['2026-11-15', 'tabungan',    2000000, 'Setoran tabungan rumah impian'],
  ['2026-11-17', 'transport',    240000, 'Naik kereta ke Jakarta urusan kantor'],
  ['2026-11-19', 'lain',         180000, 'Kopi, snacks, dan langganan internet'],
  ['2026-11-21', 'dapur',        418000, 'Sayur, telur, dan buah'],
  ['2026-11-23', 'sekolah',      310000, 'Buku tulis dan printer'],
  ['2026-11-25', 'dapur',        390000, 'Belanja menjelang akhir bulan'],
  ['2026-11-26', 'listrik',      215000, 'Air PDAM dan gotong royong RT'],
  // Oktober 2026
  ['2026-10-01', 'gaji',       14500000, 'Gaji pokok Andi'],
  ['2026-10-05', 'sampingan',    800000, 'Les privat Matematika'],
  ['2026-10-02', 'rumah',       3500000, 'Sewa rumah kontrakan'],
  ['2026-10-04', 'dapur',       1420000, 'Belanja dapur sebulan'],
  ['2026-10-06', 'listrik',      610000, 'Listrik dan air'],
  ['2026-10-08', 'sekolah',     1550000, 'SPP + ekstrakurikuler'],
  ['2026-10-11', 'transport',    870000, 'Transport sebulan'],
  ['2026-10-15', 'tabungan',    2000000, 'Setoran tabungan rutin'],
  ['2026-10-18', 'kesehatan',    420000, 'Konsultasi dokter anak'],
  ['2026-10-22', 'lain',         535000, 'Internet, kopi, kebutuhan kecil'],
  // September 2026
  ['2026-09-01', 'gaji',       14500000, 'Gaji pokok Andi'],
  ['2026-09-02', 'rumah',       3500000, 'Sewa rumah kontrakan'],
  ['2026-09-04', 'dapur',       1680000, 'Belanja dapur sebulan'],
  ['2026-09-06', 'listrik',      585000, 'Listrik dan air'],
  ['2026-09-08', 'sekolah',     2100000, 'SPP + pendaftaran semester baru'],
  ['2026-09-12', 'transport',    790000, 'Transport sebulan'],
  ['2026-09-15', 'tabungan',    1500000, 'Setoran tabungan'],
  ['2026-09-19', 'kesehatan',    260000, 'Vitamin dan obat'],
  ['2026-09-25', 'lain',         480000, 'Internet dan kebutuhan kecil'],
  // Agustus 2026
  ['2026-08-01', 'gaji',       14000000, 'Gaji pokok Andi'],
  ['2026-08-02', 'rumah',       3500000, 'Sewa rumah kontrakan'],
  ['2026-08-05', 'dapur',       1590000, 'Belanja dapur sebulan'],
  ['2026-08-07', 'listrik',      640000, 'Listrik dan air'],
  ['2026-08-09', 'sekolah',     1250000, 'SPP Agustus'],
  ['2026-08-13', 'transport',    920000, 'Transport sebulan'],
  ['2026-08-16', 'tabungan',    1500000, 'Setoran tabungan'],
  ['2026-08-20', 'lain',         690000, 'Internet, hadiah, dan lainnya'],
  // Juli 2026
  ['2026-07-01', 'gaji',       14000000, 'Gaji pokok Andi'],
  ['2026-07-02', 'rumah',       3500000, 'Sewa rumah kontrakan'],
  ['2026-07-05', 'dapur',       1510000, 'Belanja dapur sebulan'],
  ['2026-07-07', 'listrik',      570000, 'Listrik dan air'],
  ['2026-07-09', 'sekolah',     1180000, 'SPP Juli'],
  ['2026-07-14', 'transport',    760000, 'Transport sebulan'],
  ['2026-07-16', 'tabungan',    1200000, 'Setoran tabungan'],
  ['2026-07-23', 'kesehatan',    340000, 'Pemeriksaan gigi anak'],
  ['2026-07-27', 'lain',         410000, 'Internet dan kebutuhan kecil'],
  // Juni 2026
  ['2026-06-01', 'gaji',       14000000, 'Gaji pokok Andi'],
  ['2026-06-02', 'rumah',       3500000, 'Sewa rumah kontrakan'],
  ['2026-06-04', 'dapur',       1470000, 'Belanja dapur sebulan'],
  ['2026-06-06', 'listrik',      545000, 'Listrik dan air'],
  ['2026-06-08', 'sekolah',     1150000, 'SPP Juni'],
  ['2026-06-12', 'transport',    810000, 'Transport sebulan'],
  ['2026-06-15', 'tabungan',    1200000, 'Setoran tabungan'],
  ['2026-06-22', 'lain',         390000, 'Internet dan lainnya'],
];

export function makeSeedTransactions() {
  return ROWS.map(([date, category, amount, note], i) => ({
    id: 'seed-' + String(i + 1).padStart(3, '0'),
    date, category, amount, note,
  }));
}

export function makeSeedBudgets() {
  const budgets = {};
  for (const cat of CATEGORIES) if (cat.budget) budgets[cat.id] = cat.budget;
  return budgets;
}

export function makeSeedState() {
  return {
    version: 1,
    familyName: 'Keluarga Andi & Fitri',
    city: 'Bandung',
    reserveTarget: 15000000,
    transactions: makeSeedTransactions(),
    budgets: makeSeedBudgets(),
  };
}