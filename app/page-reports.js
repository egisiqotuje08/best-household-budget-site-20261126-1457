// Halaman Laporan: rekap enam bulan, rata-rata, kategori terbesar, dan tabel perbandingan bulan.
import { CATEGORIES } from './data.js';
import { getMonth, totalsFor, categoryTotals, trend } from './store.js';
import { monthLabel, rupiah, percent, escapeHtml } from './format.js';
import { pageHead, emptyState } from './ui.js';
import { advicePanel } from './advice.js';
import { drawCategoryBars, drawTrend } from './charts.js';

export function reportsPage() {
  const key = getMonth();
  const t = trend(key, 6);
  const months = t.keys.map((k) => ({ key: k, ...totalsFor(k) }));
  const avgIncome = Math.round(months.reduce((s, m) => s + m.income, 0) / months.length);
  const avgExpense = Math.round(months.reduce((s, m) => s + m.expense, 0) / months.length);
  const bestMonth = months.reduce((a, b) => (b.net > a.net ? b : a), months[0]);
  const worstMonth = months.reduce((a, b) => (b.net < a.net ? b : a), months[0]);

  const catTotals = categoryTotals(key);
  const catRows = CATEGORIES.filter((c) => c.kind === 'expense')
    .map((c) => ({ id: c.id, name: c.name, color: c.color, amount: catTotals.get(c.id) || 0 }))
    .filter((r) => r.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const totalExpense = catRows.reduce((s, r) => s + r.amount, 0) || 1;

  return `${pageHead({
    kicker: 'Rekap dan pembanding',
    title: 'Laporan',
    lead: `Enam bulan sampai ${monthLabel(key, { long: true })}. Gunakan halaman ini untuk melihat pola, bukan sekadar angka bulan ini.`,
    actions: `<button type="button" class="btn ghost" data-action="print">Cetak / simpan PDF</button>`,
  })}

  <div class="stats-grid three">
    <article class="stat"><p class="stat-label">Rata-rata pemasukan</p><p class="stat-value">${rupiah(avgIncome)}</p><p class="stat-note">per bulan, enam bulan terakhir</p></article>
    <article class="stat expense"><p class="stat-label">Rata-rata pengeluaran</p><p class="stat-value">${rupiah(avgExpense)}</p><p class="stat-note">${percent(avgExpense, avgIncome || 1)}% dari pemasukan</p></article>
    <article class="stat balance"><p class="stat-label">Rata-rata sisa</p><p class="stat-value">${rupiah(avgIncome - avgExpense)}</p><p class="stat-note">per bulan untuk ditabung</p></article>
  </div>

  <div class="dashboard-grid">
    <article class="panel wide">
      <div class="panel-head"><div><p class="kicker">Perbandingan bulanan</p><h2>Pemasukan dan pengeluaran</h2></div></div>
      <canvas id="report-trend" height="250" role="img" aria-label="Grafik garis pemasukan dan pengeluaran enam bulan"></canvas>
      <p class="panel-note">Bulan terbaik: <strong>${monthLabel(bestMonth.key, { long: true })}</strong> (sisa ${rupiah(bestMonth.net)}). Bulan terketat: <strong>${monthLabel(worstMonth.key, { long: true })}</strong> (sisa ${rupiah(worstMonth.net)}).</p>
    </article>

    <article class="panel">
      <div class="panel-head"><div><p class="kicker">${monthLabel(key, { long: true })}</p><h2>Komposisi pengeluaran</h2></div></div>
      <canvas id="report-cats" height="250" role="img" aria-label="Grafik batang pengeluaran per kategori bulan ini"></canvas>
    </article>
  </div>

  <article class="panel">
    <div class="panel-head"><div><p class="kicker">Angka mentah</p><h2>Tabel enam bulan</h2></div></div>
    ${months.length ? `<div class="table-card">
      <table class="tx-table report-table">
        <thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th><th class="num">Transaksi</th></tr></thead>
        <tbody>${months.slice().reverse().map((m) => `<tr>
          <td data-label="Bulan"><strong>${monthLabel(m.key, { long: true })}</strong></td>
          <td data-label="Pemasukan" class="num in">${rupiah(m.income)}</td>
          <td data-label="Pengeluaran" class="num out">${rupiah(m.expense)}</td>
          <td data-label="Sisa" class="num">${rupiah(m.net)}</td>
          <td data-label="Transaksi" class="num">${m.count}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : emptyState('Belum ada data', 'Catat transaksi beberapa bulan untuk melihat laporan perbandingan.')}
  </article>

  ${advicePanel()}

  <article class="panel">
    <div class="panel-head"><div><p class="kicker">Rincian ${monthLabel(key, { long: true })}</p><h2>Pengeluaran per kategori</h2></div></div>
    <ul class="share-list">
      ${catRows.length ? catRows.map((r) => `<li>
        <span class="row-dot" style="background:${r.color}"></span>
        <span class="share-name">${escapeHtml(r.name)}</span>
        <span class="share-bar"><span style="width:${Math.max(2, percent(r.amount, totalExpense))}%;background:${r.color}"></span></span>
        <span class="num">${rupiah(r.amount)}</span>
        <span class="share-pct">${percent(r.amount, totalExpense)}%</span>
      </li>`).join('') : `<li class="muted">Belum ada pengeluaran bulan ini.</li>`}
    </ul>
  </article>`;
}

export function paintReportCharts() {
  const key = getMonth();
  const t = trend(key, 6);
  const line = document.getElementById('report-trend');
  if (line) drawTrend(line, t.keys.map((k) => monthLabel(k, { year: false })), t);
  const bars = document.getElementById('report-cats');
  if (bars) {
    const catTotals = categoryTotals(key);
    const rows = CATEGORIES.filter((c) => c.kind === 'expense')
      .map((c) => ({ name: c.name, color: c.color, amount: catTotals.get(c.id) || 0 }))
      .filter((r) => r.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    drawCategoryBars(bars, rows);
  }
}
