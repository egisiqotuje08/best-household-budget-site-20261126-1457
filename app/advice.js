// Saran yang dihitung dari data pengguna sendiri: bukan teks statis, setiap kalimat memakai angka bulan ini.
import { CATEGORIES } from './data.js';
import { getState, getMonth, totalsFor, categoryTotals, trend } from './store.js';
import { addMonths, monthLabel, rupiah, percent, escapeHtml } from './format.js';
import { categoryById } from './ui.js';

const NEEDS = ['dapur', 'listrik', 'rumah', 'transport', 'sekolah', 'kesehatan'];

export function buildAdvice() {
  const key = getMonth();
  const state = getState();
  const now = totalsFor(key);
  const prev = totalsFor(addMonths(key, -1));
  const cats = categoryTotals(key);
  const advice = [];

  if (!now.income) {
    advice.push({
      tone: 'warn',
      title: 'Belum ada pemasukan tercatat',
      body: 'Catat gaji atau pemasukan lain bulan ini supaya persentase di bawah punya dasar. Tanpa pemasukan, rasio pengeluaran tidak bisa dihitung.',
    });
    return advice;
  }

  const needSpend = NEEDS.reduce((s, id) => s + (cats.get(id) || 0), 0);
  const needShare = percent(needSpend, now.income);
  if (needShare > 55) {
    advice.push({
      tone: 'warn',
      title: `Kebutuhan pokok ${needShare}% dari pemasukan`,
      body: `Pedoman 50/30/20 menyarankan maksimal 50%. Kelebihan ${rupiah(needSpend - Math.round(now.income * 0.5))} bisa ditekan dari kategori terbesar: ${topCategory(cats, NEEDS)}.`,
    });
  } else {
    advice.push({
      tone: 'good',
      title: `Kebutuhan pokok ${needShare}% dari pemasukan`,
      body: `Masih di bawah batas 50%. Sisanya ${rupiah(Math.round(now.income * 0.5) - needSpend)} bisa dialihkan ke tabungan atau pelunasan utang.`,
    });
  }

  const savings = cats.get('tabungan') || 0;
  const savingsShare = percent(savings, now.income);
  if (savingsShare < 20) {
    advice.push({
      tone: 'warn',
      title: `Tabungan baru ${savingsShare}% dari pemasukan`,
      body: `Untuk mencapai 20% Anda perlu menyisihkan ${rupiah(Math.round(now.income * 0.2) - savings)} lagi bulan ini. Target dana cadangan ${rupiah(state.reserveTarget)} tercapai dalam ${monthsToTarget(state.reserveTarget, savings)} bulan pada laju ini.`,
    });
  } else {
    advice.push({
      tone: 'good',
      title: `Tabungan ${savingsShare}% dari pemasukan`,
      body: `Di atas pedoman 20%. Dengan laju ${rupiah(savings)} per bulan, target dana cadangan ${rupiah(state.reserveTarget)} tercapai dalam ${monthsToTarget(state.reserveTarget, savings)} bulan.`,
    });
  }

  if (prev.expense && now.expense > prev.expense * 1.15) {
    const worst = biggestJumper(cats, categoryTotals(addMonths(key, -1)));
    advice.push({
      tone: 'warn',
      title: `Pengeluaran naik ${percent(now.expense - prev.expense, prev.expense)}% dari bulan lalu`,
      body: worst
        ? `Kenaikan terbesar ada di ${worst.name}: ${rupiah(worst.delta)} lebih besar dari ${monthLabel(addMonths(key, -1), { long: true })}. Periksa apakah itu kebutuhan sekali jalan atau kebiasaan baru.`
        : 'Bandingkan rincian per kategori di tabel di atas untuk menemukan sumber kenaikannya.',
    });
  }

  const overs = CATEGORIES.filter((c) => c.kind === 'expense' && state.budgets[c.id] && (cats.get(c.id) || 0) > state.budgets[c.id]);
  if (overs.length) {
    advice.push({
      tone: 'bad',
      title: `${overs.length} kategori melewati anggaran`,
      body: overs.map((c) => `${c.name} lewat ${rupiah((cats.get(c.id) || 0) - state.budgets[c.id])}`).join('; ') + '. Geser sisa anggaran kategori lain atau turunkan plafon tahun depan agar lebih realistis.',
    });
  }

  const t = trend(key, 6);
  const avgNet = Math.round(t.income.reduce((a, b, i) => a + (b - t.expense[i]), 0) / t.income.length);
  advice.push({
    tone: 'note',
    title: `Rata-rata sisa enam bulan: ${rupiah(avgNet)}`,
    body: avgNet > 0
      ? `Bila pola ini bertahan, setahun Anda menyisihkan sekitar ${rupiah(avgNet * 12)}. Naikkan target dana cadangan bila angka itu sudah rutin.`
      : 'Rata-rata sisa negatif: pengeluaran rutin lebih besar dari pemasukan. Mulai dari kategori terbesar di tabel komposisi di atas.',
  });

  return advice;
}

function topCategory(cats, ids) {
  const best = ids.map((id) => ({ id, v: cats.get(id) || 0 })).sort((a, b) => b.v - a.v)[0];
  return best && best.v ? `${categoryById(best.id).name} (${rupiah(best.v)})` : 'belum ada';
}

function monthsToTarget(target, perMonth) {
  if (!perMonth || perMonth <= 0) return 'tak terhingga';
  return Math.max(1, Math.ceil(target / perMonth));
}

function biggestJumper(nowCats, prevCats) {
  let best = null;
  for (const c of CATEGORIES) {
    if (c.kind !== 'expense') continue;
    const delta = (nowCats.get(c.id) || 0) - (prevCats.get(c.id) || 0);
    if (delta > 0 && (!best || delta > best.delta)) best = { name: c.name, delta };
  }
  return best;
}

export function advicePanel() {
  const items = buildAdvice();
  return `<article class="panel advice">
    <div class="panel-head"><div><p class="kicker">Dihitung dari angka Anda</p><h2>Saran untuk bulan depan</h2></div></div>
    <ul class="advice-list">
      ${items.map((a) => `<li class="${a.tone}">
        <span class="advice-dot" aria-hidden="true"></span>
        <div><strong>${escapeHtml(a.title)}</strong><p>${escapeHtml(a.body)}</p></div>
      </li>`).join('')}
    </ul>
  </article>`;
}
