// Pengontrol aplikasi: rute hash, navigasi bulan, dialog transaksi, filter, anggaran, ekspor/impor, dan render ulang.
import { CATEGORIES } from './data.js';
import { rupiah, monthLabel, todayISO, escapeHtml } from './format.js';
import {
  getState, getMonth, setMonth, persist, replaceState, resetToSeed,
  getTransaction, upsertTransaction, deleteTransaction, stateToJSON, exportFilename,
} from './store.js';
import { categoryById } from './ui.js';
import { dashboard, paintDashboardCharts } from './page-dashboard.js';
import { transactionList, filterState } from './page-transactions.js';
import { budgetsPage } from './page-budgets.js';
import { reportsPage, paintReportCharts } from './page-reports.js';
import { settingsPage } from './page-settings.js';

const view = document.getElementById('view');
const dialog = document.getElementById('tx-dialog');
const form = document.getElementById('tx-form');
const confirmDialog = document.getElementById('confirm-dialog');
const toast = document.getElementById('toast');
const ROUTES = ['dashboard', 'transaksi', 'anggaran', 'laporan', 'pengaturan'];
let editingId = null;
let pendingDeleteId = null;
let toastTimer = 0;
let importNote = null;

window.__shotReady = false;

function route() {
  const raw = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
  return ROUTES.includes(raw) ? raw : 'dashboard';
}

function notify(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

function render({ keepScroll = false } = {}) {
  window.__shotReady = false;
  const page = route();
  const y = window.scrollY;
  for (const link of document.querySelectorAll('[data-route]')) {
    const active = link.dataset.route === page;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.getElementById('month-name').textContent = monthLabel(getMonth(), { long: true });
  document.getElementById('month-hint').textContent = getMonth() === todayISO().slice(0, 7) ? 'bulan berjalan' : 'arsip';

  if (page === 'dashboard') view.innerHTML = dashboard();
  else if (page === 'transaksi') view.innerHTML = transactionList();
  else if (page === 'anggaran') view.innerHTML = budgetsPage();
  else if (page === 'laporan') view.innerHTML = reportsPage();
  else view.innerHTML = settingsPage(importNote);

  document.title = `${page[0].toUpperCase() + page.slice(1)} — Rumah Arus`;
  requestAnimationFrame(() => {
    if (page === 'dashboard') paintDashboardCharts();
    if (page === 'laporan') paintReportCharts();
    window.scrollTo(0, keepScroll ? y : 0);
    window.__shotReady = true;
  });
}

function fillCategoryOptions(kind) {
  const select = form.elements.category;
  const items = CATEGORIES.filter((c) => c.kind === kind);
  select.innerHTML = items.map((c) => `<option value="${c.id}">${escapeHtml(c.icon + '  ' + c.name)}</option>`).join('');
}

function openTransaction(id = null, presetType = 'expense') {
  editingId = id;
  const tx = id ? getTransaction(id) : null;
  const type = tx ? categoryById(tx.category).kind : presetType;
  for (const radio of form.querySelectorAll('input[name="type"]')) radio.checked = radio.value === type;
  fillCategoryOptions(type);
  form.elements.date.value = tx ? tx.date : todayISO();
  form.elements.amount.value = tx ? tx.amount : '';
  form.elements.category.value = tx ? tx.category : (type === 'income' ? 'gaji' : 'dapur');
  form.elements.note.value = tx ? tx.note : '';
  document.getElementById('tx-title').textContent = tx ? 'Ubah transaksi' : 'Catat transaksi baru';
  document.getElementById('tx-submit').textContent = tx ? 'Simpan perubahan' : 'Simpan transaksi';
  document.getElementById('form-error').hidden = true;
  updatePreview();
  dialog.showModal();
}

function updatePreview() {
  const amount = Number(form.elements.amount.value) || 0;
  document.getElementById('amount-preview').textContent = `Jumlah yang akan disimpan: ${rupiah(amount)}`;
}

function saveSettings() {
  const state = getState();
  state.familyName = document.getElementById('set-family').value.trim() || state.familyName;
  state.city = document.getElementById('set-city').value.trim() || state.city;
  state.reserveTarget = Math.max(0, Math.round(Number(document.getElementById('set-reserve').value) || 0));
  persist();
  notify('Pengaturan keluarga tersimpan.');
  render({ keepScroll: true });
}

function exportJSON() {
  const blob = new Blob([stateToJSON()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = exportFilename();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify('Berkas JSON berhasil diunduh.');
}

async function importJSON(file) {
  try {
    const text = await file.text();
    replaceState(JSON.parse(text));
    importNote = { ok: true, text: `Berhasil memuat ${getState().transactions.length} transaksi dari ${file.name}.` };
    notify('Data berhasil diimpor.');
    render({ keepScroll: true });
  } catch (err) {
    importNote = { ok: false, text: 'Gagal: ' + (err && err.message ? err.message : 'berkas tidak dapat dibaca.') };
    const status = document.getElementById('import-status');
    if (status) {
      status.textContent = importNote.text;
      status.className = 'import-status bad';
    }
  }
}

function suggestBudgets() {
  const state = getState();
  // Saran dihitung dari pemasukan rata-rata seluruh data, bukan dari angka hard-coded.
  const months = new Set(state.transactions.filter((t) => ['gaji', 'sampingan'].includes(t.category)).map((t) => t.date.slice(0, 7)));
  const total = state.transactions.filter((t) => ['gaji', 'sampingan'].includes(t.category)).reduce((s, t) => s + t.amount, 0);
  const avg = months.size ? Math.round(total / months.size) : 0;
  if (!avg) return notify('Belum ada pemasukan untuk dijadikan dasar saran.');
  const weights = { dapur: 0.20, listrik: 0.05, sekolah: 0.10, transport: 0.06, rumah: 0.24, kesehatan: 0.04, tabungan: 0.12, lain: 0.03 };
  for (const [id, weight] of Object.entries(weights)) state.budgets[id] = Math.round((avg * weight) / 50000) * 50000;
  persist();
  notify(`Saran anggaran dihitung dari pemasukan rata-rata ${rupiah(avg)}.`);
  render({ keepScroll: true });
}

// --- event delegation untuk isi halaman ---
view.addEventListener('click', (event) => {
  const el = event.target.closest('button, a');
  if (!el) return;
  if (el.dataset.action === 'new-tx') return openTransaction();
  if (el.dataset.action === 'print') return window.print();
  if (el.dataset.action === 'clear-filter') {
    filterState.query = ''; filterState.kind = 'all'; filterState.category = 'all';
    return render({ keepScroll: true });
  }
  if (el.dataset.action === 'save-settings') return saveSettings();
  if (el.dataset.action === 'export') return exportJSON();
  if (el.dataset.action === 'reset') {
    pendingDeleteId = '__reset__';
    document.getElementById('confirm-title').textContent = 'Kembalikan data contoh?';
    document.getElementById('confirm-text').textContent = 'Seluruh transaksi, anggaran, dan pengaturan Anda akan diganti dengan data contoh. Unduh JSON dulu jika ingin menyimpannya.';
    document.getElementById('confirm-yes').textContent = 'Ya, kembalikan';
    confirmDialog.showModal();
    return;
  }
  if (el.dataset.action === 'suggest-budget') return suggestBudgets();
  if (el.dataset.filterKind) {
    filterState.kind = el.dataset.filterKind;
    return render({ keepScroll: true });
  }
  if (el.dataset.filterCat) {
    filterState.category = el.dataset.filterCat;
    return render({ keepScroll: true });
  }
  if (el.dataset.edit) return openTransaction(el.dataset.edit);
  if (el.dataset.delete) {
    pendingDeleteId = el.dataset.delete;
    const tx = getTransaction(pendingDeleteId);
    const c = tx ? categoryById(tx.category) : null;
    document.getElementById('confirm-title').textContent = 'Hapus transaksi?';
    document.getElementById('confirm-text').textContent = tx
      ? `${c.name} · ${rupiah(tx.amount)} · ${tx.note || 'tanpa catatan'} — tindakan ini tidak bisa dibatalkan.`
      : 'Transaksi ini akan dihapus.';
    document.getElementById('confirm-yes').textContent = 'Ya, hapus';
    confirmDialog.showModal();
    return;
  }
});

view.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    filterState.query = event.target.value;
    const pos = event.target.selectionStart;
    render({ keepScroll: true });
    const next = document.getElementById('tx-search');
    if (next) { next.focus(); next.setSelectionRange(pos, pos); }
  }
});

view.addEventListener('change', (event) => {
  if (event.target.id === 'tx-sort') {
    filterState.sort = event.target.value;
    render({ keepScroll: true });
  }
  if (event.target.id === 'import-file' && event.target.files && event.target.files[0]) {
    importJSON(event.target.files[0]);
  }
});

view.addEventListener('focusout', (event) => {
  const input = event.target;
  if (!input.dataset || !input.dataset.budget) return;
  const id = input.dataset.budget;
  const value = Math.max(0, Math.round(Number(input.value) || 0));
  if (getState().budgets[id] === value) return;
  getState().budgets[id] = value;
  persist();
  notify(`Anggaran ${categoryById(id).name}: ${rupiah(value)}`);
  render({ keepScroll: true });
});

view.addEventListener('keydown', (event) => {
  if (event.target.dataset && event.target.dataset.budget && event.key === 'Enter') {
    event.preventDefault();
    event.target.blur();
  }
});

// --- dialog transaksi ---
form.addEventListener('input', () => {
  updatePreview();
  document.getElementById('form-error').hidden = true;
});
form.addEventListener('change', (event) => {
  if (event.target.name === 'type') {
    fillCategoryOptions(event.target.value);
    form.elements.category.value = event.target.value === 'income' ? 'gaji' : 'dapur';
  }
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const amount = Math.round(Number(data.get('amount')) || 0);
  const date = String(data.get('date') || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return showFormError('Pilih tanggal yang valid.');
  if (amount <= 0) return showFormError('Jumlah harus lebih dari nol rupiah.');
  const category = String(data.get('category'));
  if (!CATEGORIES.some((c) => c.id === category)) return showFormError('Pilih kategori yang tersedia.');
  upsertTransaction({ id: editingId || undefined, date, amount, category, note: String(data.get('note') || '') });
  dialog.close();
  notify(editingId ? 'Transaksi diperbarui.' : 'Transaksi berhasil dicatat.');
  render();
});
function showFormError(message) {
  const box = document.getElementById('form-error');
  box.textContent = message;
  box.hidden = false;
}

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}
for (const dlg of [dialog, confirmDialog]) {
  dlg.addEventListener('click', (event) => {
    if (event.target === dlg) dlg.close();
  });
}
document.getElementById('confirm-yes').addEventListener('click', () => {
  if (pendingDeleteId === '__reset__') {
    resetToSeed();
    notify('Data contoh berhasil dikembalikan.');
  } else if (pendingDeleteId && deleteTransaction(pendingDeleteId)) {
    notify('Transaksi dihapus.');
  }
  pendingDeleteId = null;
  confirmDialog.close();
  render();
});

// --- navigasi dan bulan ---
document.getElementById('month-prev').addEventListener('click', () => shiftMonth(-1));
document.getElementById('month-next').addEventListener('click', () => shiftMonth(1));
function shiftMonth(delta) {
  const [y, m] = getMonth().split('-').map(Number);
  const total = y * 12 + m - 1 + delta;
  setMonth(`${Math.floor(total / 12)}-${String((total % 12 + 12) % 12 + 1).padStart(2, '0')}`);
  render();
}
window.addEventListener('hashchange', () => render());

let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (route() === 'dashboard') paintDashboardCharts();
    if (route() === 'laporan') paintReportCharts();
  }, 120);
});

// Paparkan API kecil untuk uji otomatis (dump-dom dan klik headless).
window.__rumahArus = {
  render,
  total: () => {
    const s = getState();
    return s.transactions.length;
  },
  state: () => JSON.parse(JSON.stringify(getState())),
  month: () => getMonth(),
  go: (page) => { location.hash = '#/' + page; },
  setMonth: (key) => { setMonth(key); render(); },
};

if (!location.hash) location.replace('#/dashboard');
render();
