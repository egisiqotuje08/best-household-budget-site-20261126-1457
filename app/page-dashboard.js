// Halaman Dashboard: ringkasan bulan berjalan, perbandingan bulan lalu, grafik batang dan garis tren.
import { CATEGORIES } from './data.js';
import { getState, getMonth, totalsFor, categoryTotals, trend, monthTransactions } from './store.js';
import { addMonths, monthLabel, rupiah, percent, escapeHtml, daysRemaining } from './format.js';
import { pageHead, statCard, categoryById, categoryChip, emptyState, deltaText, progressBar, budgetState } from './ui.js';
import { drawCategoryBars, drawTrend } from './charts.js';

export function dashboard() {
  const key = getMonth();
  const state = getState();
  const now = totalsFor(key);
  const before = totalsFor(addMonths(key, -1));
  const catTotals = categoryTotals(key);
  const savingRate = now.income ? percent(Math.max(0, now.net), now.income) : 0;

  const spendRows = CATEGORIES.filter((c) => c.kind === 'expense')
    .map((c) => ({ id: c.id, name: c.name, color: c.color, amount: catTotals.get(c.id) || 0 }))
    .filter((r) => r.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const recent = monthTransactions(key).slice(0, 5);
  const budgetsNear = CATEGORIES.filter((c) => c.kind === 'expense' && state.budgets[c.id])
    .map((c) => {
      const spent = catTotals.get(c.id) || 0;
      const budget = state.budgets[c.id];
      return { c, spent, budget, ratio: budget ? spent / budget : 0 };
    })
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 4);

  const top = spendRows[0] || { name: '—', amount: 0 };
  const daysLeft = daysRemaining(key);
  const perDay = daysLeft > 0 ? Math.round(Math.max(0, now.net) / daysLeft) : 0;

  return `${pageHead({
    kicker: `Ringkasan bulan · ${state.familyName}`,
    title: `Arus uang ${monthLabel(key, { long: true })}`,
    lead: 'Semua angka di bawah dihitung dari transaksi yang tersimpan di perangkat ini. Pilih bulan di kanan atas untuk berpindah.',
    actions: `<button type="button" class="btn primary" data-action="new-tx"><span aria-hidden="true">＋</span> Catat transaksi</button>`,
  })}

  <div class="stats-grid">
    ${statCard({ label: 'Pemasukan bulan ini', value: rupiah(now.income), note: `${now.count} transaksi tercatat`, tone: 'income', trend: deltaText(now.income, before.income) })}
    ${statCard({ label: 'Pengeluaran bulan ini', value: rupiah(now.expense), note: `tersebar di ${spendRows.length} kategori`, tone: 'expense', trend: deltaText(now.expense, before.expense, false) })}
    ${statCard({ label: 'Sisa bulan ini', value: rupiah(now.net), note: now.net >= 0 ? `bisa dipakai ${rupiah(perDay)}/hari s.d. akhir bulan` : 'pengeluaran melebihi pemasukan', tone: now.net >= 0 ? 'balance' : 'alarm' })}
    ${statCard({ label: 'Tingkat menabung', value: `${savingRate}%`, note: savingRate >= 20 ? 'Sehat — di atas 20%' : 'Coba sisihkan minimal 20%', tone: 'rate' })}
  </div>

  <div class="dashboard-grid">
    <article class="panel wide">
      <div class="panel-head">
        <div><p class="kicker">Ke mana uang pergi</p><h2>Pengeluaran per kategori</h2></div>
        <a class="text-link" href="#/laporan">Lihat laporan →</a>
      </div>
      <canvas id="chart-categories" height="212" role="img" aria-label="Grafik batang pengeluaran per kategori"></canvas>
      <p class="panel-note">Pengeluaran terbesar: <strong>${escapeHtml(top.name)}</strong> · ${rupiah(top.amount)} · ${percent(top.amount, now.expense)}% dari total bulan ini.</p>
    </article>

    <article class="panel">
      <div class="panel-head">
        <div><p class="kicker">Enam bulan terakhir</p><h2>Tren arus kas</h2></div>
      </div>
      <canvas id="chart-trend" height="212" role="img" aria-label="Grafik garis tren pemasukan dan pengeluaran enam bulan"></canvas>
      <p class="panel-note">Hijau = pemasukan, merah = pengeluaran. Bulan lalu sisa <strong>${rupiah(before.net)}</strong>. Target dana cadangan: <strong>${rupiah(state.reserveTarget, { compact: true })}</strong>.</p>
    </article>
  </div>

  <div class="dashboard-grid lower">
    <article class="panel">
      <div class="panel-head">
        <div><p class="kicker">Paling dekat dengan batas</p><h2>Pengingat anggaran</h2></div>
        <a class="text-link" href="#/anggaran">Atur anggaran →</a>
      </div>
      <div class="budget-mini-list">
        ${budgetsNear.length ? budgetsNear.map(({ c, spent, budget }) => {
          const st = budgetState(spent, budget);
          return `<div class="budget-mini">
            <div class="mini-top"><span>${categoryChip(c.id)}</span><span class="mini-state ${st.cls}">${escapeHtml(st.label)}</span></div>
            ${progressBar(spent, budget, c.color)}
            <p class="mini-note">${rupiah(spent)} dari ${rupiah(budget)}</p>
          </div>`;
        }).join('') : emptyState('Belum ada anggaran', 'Isi anggaran per kategori di halaman Anggaran untuk melihat peringatannya di sini.')}
      </div>
    </article>

    <article class="panel">
      <div class="panel-head">
        <div><p class="kicker">Aktivitas terbaru</p><h2>Catatan terakhir</h2></div>
        <a class="text-link" href="#/transaksi">Semua transaksi →</a>
      </div>
      ${recent.length ? `<ul class="recent-list">${recent.map((t) => {
        const c = categoryById(t.category);
        const plus = c.kind === 'income';
        return `<li><span class="row-dot" style="background:${c.color}"></span>
          <span class="row-main"><strong>${escapeHtml(t.note || c.name)}</strong><small>${escapeHtml(c.name)} · ${escapeHtml(t.date)}</small></span>
          <span class="row-amount ${plus ? 'in' : 'out'}">${plus ? '+' : '−'}${rupiah(t.amount)}</span></li>`;
      }).join('')}</ul>` : emptyState('Belum ada transaksi', 'Catat pemasukan atau pengeluaran pertama Anda untuk mengisi dashboard ini.')}
    </article>
  </div>`;
}

export function paintDashboardCharts() {
  const key = getMonth();
  const catTotals = categoryTotals(key);
  const rows = CATEGORIES.filter((c) => c.kind === 'expense')
    .map((c) => ({ name: c.name, color: c.color, amount: catTotals.get(c.id) || 0 }))
    .filter((r) => r.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const bars = document.getElementById('chart-categories');
  const line = document.getElementById('chart-trend');
  if (bars) drawCategoryBars(bars, rows);
  if (line) {
    const t = trend(key, 6);
    drawTrend(line, t.keys.map((k) => monthLabel(k, { year: false })), t);
  }
}
