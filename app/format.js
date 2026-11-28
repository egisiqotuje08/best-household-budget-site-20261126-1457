// Format angka dan tanggal untuk Indonesia: Rp 1.450.000 dan "26 Nov 2026".
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function rupiah(value, { compact = false } = {}) {
  const n = Math.round(Number(value) || 0);
  const negative = n < 0;
  const digits = Math.abs(n).toLocaleString('id-ID');
  if (compact && Math.abs(n) >= 1000000) {
    const juta = Math.abs(n) / 1000000;
    const text = (juta >= 10 ? juta.toFixed(0) : juta.toFixed(1).replace('.', ',')).replace(',0', '');
    return (negative ? '-' : '') + 'Rp ' + text + ' jt';
  }
  if (compact && Math.abs(n) >= 1000) {
    return (negative ? '-' : '') + 'Rp ' + Math.round(Math.abs(n) / 1000) + ' rb';
  }
  return (negative ? '-Rp ' : 'Rp ') + digits;
}

export function signedRupiah(value) {
  const n = Math.round(Number(value) || 0);
  return (n > 0 ? '+ ' : n < 0 ? '− ' : '') + rupiah(Math.abs(n));
}

export function monthKey(date) {
  return String(date).slice(0, 7);
}

export function monthLabel(key, { long = false, year = true } = {}) {
  const [y, m] = String(key).split('-').map(Number);
  const names = long ? MONTHS_LONG : MONTHS_SHORT;
  const name = names[(m || 1) - 1] || '';
  return year ? `${name} ${y}` : name;
}

export function shortDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return `${d} ${MONTHS_SHORT[(m || 1) - 1]} ${y}`;
}

export function longDate(iso) {
  const date = new Date(`${iso}T00:00:00`);
  return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

export function todayISO() {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${m}-${d}`;
}

export function addMonths(key, delta) {
  const [y, m] = String(key).split('-').map(Number);
  const total = (y * 12) + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = (total % 12 + 12) % 12 + 1;
  return `${ny}-${String(nm).padStart(2, '0')}`;
}

export function percent(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function parseAmount(text) {
  const digits = String(text ?? '').replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

// Sisa hari dalam bulan itu, dihitung dari hari ini bila bulan berjalan; 0 untuk bulan lampau.
export function daysRemaining(key) {
  const today = todayISO();
  const [y, m] = String(key).split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  if (key === monthKey(today)) return lastDay - Number(today.slice(8, 10)) + 1;
  if (key > monthKey(today)) return lastDay;
  return 0;
}
