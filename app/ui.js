// Potongan tampilan yang dipakai banyak halaman: kartu statistik, bilah kemajuan, chip kategori, dan keadaan kosong.
import { rupiah, escapeHtml } from './format.js';
import { CATEGORIES } from './data.js';

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || { id, name: 'Tanpa kategori', icon: '◌', color: '#8a8a80', kind: 'expense' };
export const expenseCategories = () => CATEGORIES.filter((c) => c.kind === 'expense');

export function pageHead({ kicker, title, lead, actions = '' }) {
  return `<header class="page-head">
    <div>
      <p class="kicker">${escapeHtml(kicker)}</p>
      <h1>${escapeHtml(title)}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ''}
    </div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ''}
  </header>`;
}

export function statCard({ label, value, note, tone = '', trend = '' }) {
  return `<article class="stat ${tone}">
    <p class="stat-label">${escapeHtml(label)}</p>
    <p class="stat-value">${value}</p>
    <p class="stat-note">${trend ? `<span class="delta ${trend.dir}">${trend.text}</span> ` : ''}${note || ''}</p>
  </article>`;
}

export function progressBar(spent, budget, color) {
  const ratio = budget > 0 ? spent / budget : 0;
  const width = Math.min(100, Math.round(ratio * 100));
  const state = ratio > 1 ? 'over' : ratio >= 0.85 ? 'warn' : 'ok';
  return `<div class="progress ${state}" role="img" aria-label="Terpakai ${width}% dari anggaran">
    <span style="width:${width}%;background:${state === 'ok' ? color : state === 'warn' ? '#c99a2e' : '#b5506a'}"></span>
  </div>`;
}

export function budgetState(spent, budget) {
  if (!budget) return { label: 'Belum dianggarkan', cls: 'muted' };
  const ratio = spent / budget;
  if (ratio > 1) return { label: `Lewat ${rupiah(spent - budget)}`, cls: 'over' };
  if (ratio >= 0.85) return { label: `Hampir habis · sisa ${rupiah(budget - spent)}`, cls: 'warn' };
  return { label: `Sisa ${rupiah(budget - spent)}`, cls: 'ok' };
}

export function categoryChip(id) {
  const c = categoryById(id);
  return `<span class="chip" style="--chip:${c.color}"><span class="chip-ico" aria-hidden="true">${c.icon}</span>${escapeHtml(c.name)}</span>`;
}

export function emptyState(title, text, action = '') {
  return `<div class="empty">
    <p class="empty-title">${escapeHtml(title)}</p>
    <p class="empty-text">${escapeHtml(text)}</p>
    ${action}
  </div>`;
}

export function deltaText(current, previous, goodWhenUp = true) {
  if (!previous) return { dir: 'flat', text: 'bulan pertama' };
  const diff = current - previous;
  const pct = Math.round((diff / previous) * 100);
  if (pct === 0) return { dir: 'flat', text: 'sama dengan bulan lalu' };
  const good = diff > 0 ? goodWhenUp : !goodWhenUp;
  return { dir: good ? 'good' : 'bad', text: `${diff > 0 ? '+' : ''}${pct}% vs bulan lalu` };
}
