// Halaman Transaksi: daftar bulan berjalan dengan pencarian, filter jenis/kategori, urutan, serta edit dan hapus.
import { CATEGORIES } from './data.js';
import { getMonth, monthTransactions, totalsFor, categoryTotals } from './store.js';
import { monthLabel, rupiah, shortDate, escapeHtml } from './format.js';
import { pageHead, categoryById, categoryChip, emptyState } from './ui.js';

export const filterState = { query: '', kind: 'all', category: 'all', sort: 'date-desc' };

export function transactionList() {
  const key = getMonth();
  const all = monthTransactions(key);
  const totals = totalsFor(key);
  const catTotals = categoryTotals(key);
  const q = filterState.query.trim().toLowerCase();

  let rows = all.filter((t) => {
    const c = categoryById(t.category);
    if (filterState.kind !== 'all' && c.kind !== filterState.kind) return false;
    if (filterState.category !== 'all' && t.category !== filterState.category) return false;
    if (!q) return true;
    return (t.note || '').toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || t.date.includes(q);
  });

  rows = rows.slice().sort((a, b) => {
    if (filterState.sort === 'amount-desc') return b.amount - a.amount;
    if (filterState.sort === 'amount-asc') return a.amount - b.amount;
    if (filterState.sort === 'date-asc') return a.date.localeCompare(b.date);
    return b.date.localeCompare(a.date);
  });

  const chips = [{ id: 'all', name: 'Semua kategori' }, ...CATEGORIES].map((c) =>
    `<button type="button" class="pill ${filterState.category === c.id ? 'on' : ''}" data-filter-cat="${c.id}">${escapeHtml(c.name)}</button>`).join('');

  const rowsHtml = rows.length ? rows.map((t) => {
    const c = categoryById(t.category);
    const plus = c.kind === 'income';
    return `<tr>
      <td data-label="Tanggal"><span class="cell-date">${shortDate(t.date)}</span></td>
      <td data-label="Kategori">${categoryChip(t.category)}</td>
      <td data-label="Catatan"><span class="cell-note">${escapeHtml(t.note || '—')}</span></td>
      <td data-label="Jumlah" class="num ${plus ? 'in' : 'out'}">${plus ? '+' : '−'}${rupiah(t.amount)}</td>
      <td class="cell-actions">
        <button type="button" class="icon-btn small" data-edit="${t.id}" aria-label="Ubah transaksi ${escapeHtml(t.note || c.name)}">✎</button>
        <button type="button" class="icon-btn small danger" data-delete="${t.id}" aria-label="Hapus transaksi ${escapeHtml(t.note || c.name)}">🗑</button>
      </td>
    </tr>`;
  }).join('') : '';

  return `${pageHead({
    kicker: `Buku kas · ${monthLabel(key, { long: true })}`,
    title: 'Transaksi',
    lead: `Semua pemasukan dan pengeluaran bulan ini dalam satu daftar. ${all.length} transaksi, total masuk ${rupiah(totals.income)}, total keluar ${rupiah(totals.expense)}.`,
    actions: `<button type="button" class="btn primary" data-action="new-tx"><span aria-hidden="true">＋</span> Catat transaksi</button>`,
  })}

  <div class="toolbar">
    <label class="search">
      <span class="sr-only">Cari transaksi</span>
      <input type="search" id="tx-search" value="${escapeHtml(filterState.query)}" placeholder="Cari catatan, kategori, atau tanggal…">
    </label>
    <div class="seg small" role="group" aria-label="Filter jenis">
      <button type="button" class="${filterState.kind === 'all' ? 'on' : ''}" data-filter-kind="all">Semua</button>
      <button type="button" class="${filterState.kind === 'income' ? 'on' : ''}" data-filter-kind="income">Masuk</button>
      <button type="button" class="${filterState.kind === 'expense' ? 'on' : ''}" data-filter-kind="expense">Keluar</button>
    </div>
    <label class="select-inline">
      <span>Urutkan</span>
      <select id="tx-sort">
        <option value="date-desc"${filterState.sort === 'date-desc' ? ' selected' : ''}>Terbaru</option>
        <option value="date-asc"${filterState.sort === 'date-asc' ? ' selected' : ''}>Terlama</option>
        <option value="amount-desc"${filterState.sort === 'amount-desc' ? ' selected' : ''}>Jumlah terbesar</option>
        <option value="amount-asc"${filterState.sort === 'amount-asc' ? ' selected' : ''}>Jumlah terkecil</option>
      </select>
    </label>
  </div>

  <div class="pill-row" aria-label="Filter kategori">${chips}</div>

  ${rows.length ? `<div class="table-card">
    <table class="tx-table">
      <thead><tr><th>Tanggal</th><th>Kategori</th><th>Catatan</th><th class="num">Jumlah</th><th><span class="sr-only">Tindakan</span></th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>
  <p class="table-foot">Menampilkan ${rows.length} dari ${all.length} transaksi bulan ini. ${filterState.query || filterState.kind !== 'all' || filterState.category !== 'all' ? '<button type="button" class="text-link" data-action="clear-filter">Hapus semua filter</button>' : ''}</p>`
  : emptyState('Tidak ada transaksi yang cocok', 'Ubah kata kunci atau filter, atau catat transaksi baru untuk bulan ini.', '<button type="button" class="btn ghost" data-action="clear-filter">Hapus filter</button>')}

  <article class="panel tight">
    <div class="panel-head"><div><p class="kicker">Rincian per kategori</p><h2>Total bulan ini</h2></div></div>
    <ul class="mini-totals">
      ${CATEGORIES.map((c) => {
        const v = catTotals.get(c.id) || 0;
        return v ? `<li><span class="row-dot" style="background:${c.color}"></span><span>${escapeHtml(c.name)}</span><span class="num">${rupiah(v)}</span></li>` : '';
      }).join('')}
    </ul>
  </article>`;
}
