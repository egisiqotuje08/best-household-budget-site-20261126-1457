// Halaman Anggaran: atur plafon per kategori, lihat pemakaian, dan saran alokasi 50/30/20 dari pemasukan bulan ini.
import { CATEGORIES } from './data.js';
import { getState, getMonth, totalsFor, categoryTotals } from './store.js';
import { monthLabel, rupiah, percent, escapeHtml } from './format.js';
import { pageHead, progressBar, budgetState, emptyState } from './ui.js';

export function budgetsPage() {
  const key = getMonth();
  const state = getState();
  const totals = totalsFor(key);
  const catTotals = categoryTotals(key);
  const expenses = CATEGORIES.filter((c) => c.kind === 'expense');

  const totalBudget = expenses.reduce((sum, c) => sum + (Number(state.budgets[c.id]) || 0), 0);
  const totalSpent = totals.expense;
  const remaining = totalBudget - totalSpent;

  const needs = ['dapur', 'listrik', 'rumah', 'transport', 'sekolah', 'kesehatan'];
  const wants = ['lain'];
  const future = ['tabungan'];
  const group = (ids) => ids.reduce((s, id) => s + (catTotals.get(id) || 0), 0);
  const needSpend = group(needs), wantSpend = group(wants), futureSpend = group(future);
  const income = totals.income || 1;

  return `${pageHead({
    kicker: `Plafon belanja · ${monthLabel(key, { long: true })}`,
    title: 'Anggaran bulanan',
    lead: 'Tetapkan batas tiap kategori. Bilah berubah kuning saat 85% terpakai dan merah saat anggaran terlampaui.',
    actions: `<button type="button" class="btn ghost" data-action="suggest-budget">Isi saran 50/30/20</button>`,
  })}

  <div class="stats-grid three">
    <article class="stat"><p class="stat-label">Total anggaran</p><p class="stat-value">${rupiah(totalBudget)}</p><p class="stat-note">${expenses.filter((c) => state.budgets[c.id]).length} dari ${expenses.length} kategori dianggarkan</p></article>
    <article class="stat expense"><p class="stat-label">Terpakai</p><p class="stat-value">${rupiah(totalSpent)}</p><p class="stat-note">${percent(totalSpent, totalBudget || 1)}% dari total anggaran</p></article>
    <article class="stat ${remaining >= 0 ? 'income' : 'alarm'}"><p class="stat-label">${remaining >= 0 ? 'Masih tersedia' : 'Kelebihan'}</p><p class="stat-value">${rupiah(Math.abs(remaining))}</p><p class="stat-note">${remaining >= 0 ? 'bisa dipakai sampai akhir bulan' : 'kurangi belanja atau geser anggaran'}</p></article>
  </div>

  <article class="panel">
    <div class="panel-head"><div><p class="kicker">Satu baris per kategori</p><h2>Batas dan pemakaian</h2></div></div>
    <div class="budget-rows">
      ${expenses.map((c) => {
        const spent = catTotals.get(c.id) || 0;
        const budget = Number(state.budgets[c.id]) || 0;
        const st = budgetState(spent, budget);
        return `<div class="budget-row">
          <div class="budget-id">
            <span class="cat-ico" style="background:${c.color}1f;color:${c.color}">${c.icon}</span>
            <div><strong>${escapeHtml(c.name)}</strong><small>${spent ? `${rupiah(spent)} terpakai` : 'belum ada pengeluaran'}</small></div>
          </div>
          <div class="budget-bar">
            ${progressBar(spent, budget, c.color)}
            <p class="mini-note ${st.cls}">${escapeHtml(st.label)}${budget ? ` · ${percent(spent, budget)}%` : ''}</p>
          </div>
          <label class="budget-input">
            <span class="sr-only">Anggaran ${escapeHtml(c.name)}</span>
            <span class="rp">Rp</span>
            <input type="number" min="0" step="50000" value="${budget}" data-budget="${c.id}" inputmode="numeric">
          </label>
        </div>`;
      }).join('')}
    </div>
    <p class="panel-note">Anggaran disimpan otomatis saat Anda menekan Enter atau meninggalkan kolom. Nilai 0 berarti kategori belum dianggarkan.</p>
  </article>

  <div class="dashboard-grid">
    <article class="panel">
      <div class="panel-head"><div><p class="kicker">Panduan cepat</p><h2>Alokasi 50 / 30 / 20</h2></div></div>
      <p class="panel-note">Dari pemasukan ${rupiah(totals.income)} bulan ini: separuh untuk kebutuhan pokok, tiga puluh persen untuk keinginan, dua puluh persen untuk masa depan.</p>
      <ul class="rule-list">
        <li><span class="rule-tag need">50%</span><div><strong>Kebutuhan</strong><small>${rupiah(Math.round(income * 0.5))} — dapur, sewa, listrik, sekolah, transport</small></div><span class="num">${rupiah(needSpend)}</span></li>
        <li><span class="rule-tag want">30%</span><div><strong>Keinginan</strong><small>${rupiah(Math.round(income * 0.3))} — rekreasi, langganan, lain-lain</small></div><span class="num">${rupiah(wantSpend)}</span></li>
        <li><span class="rule-tag future">20%</span><div><strong>Masa depan</strong><small>${rupiah(Math.round(income * 0.2))} — tabungan dan investasi</small></div><span class="num">${rupiah(futureSpend)}</span></li>
      </ul>
    </article>

    <article class="panel">
      <div class="panel-head"><div><p class="kicker">Cek cepat</p><h2>Kategori yang perlu perhatian</h2></div></div>
      ${(() => {
        const alerts = expenses
          .map((c) => ({ c, spent: catTotals.get(c.id) || 0, budget: Number(state.budgets[c.id]) || 0 }))
          .filter((x) => x.budget && x.spent / x.budget >= 0.85)
          .sort((a, b) => b.spent / b.budget - a.spent / a.budget);
        if (!alerts.length) return emptyState('Semua terkendali', 'Tidak ada kategori yang sudah memakai 85% anggaran atau lebih. Terus catat pengeluaran agar peringatan ini akurat.');
        return `<ul class="alert-list">${alerts.map(({ c, spent, budget }) => {
          const over = spent > budget;
          return `<li><span class="row-dot" style="background:${c.color}"></span><div><strong>${escapeHtml(c.name)}</strong><small>${rupiah(spent)} dari ${rupiah(budget)}</small></div><span class="badge ${over ? 'over' : 'warn'}">${over ? 'Lewat ' + rupiah(spent - budget) : percent(spent, budget) + '%'}</span></li>`;
        }).join('')}</ul>`;
      })()}
    </article>
  </div>`;
}
