// Dua grafik digambar sendiri dengan Canvas 2D: batang pengeluaran per kategori dan garis tren enam bulan.
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const INK = '#22382f';
const MUTED = '#78877c';
const GRID = '#e5e9df';

function fit(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(240, canvas.clientWidth);
  // Tinggi diambil dari atribut height, bukan clientHeight: mengukur diri sendiri setelah
  // canvas.width/height diubah membuat kanvas tumbuh tiap render.
  const height = Number(canvas.getAttribute('height')) || 200;
  canvas.style.height = height + 'px';
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.font = `11px ${FONT}`;
  return { ctx, width, height };
}

function niceCeiling(value) {
  if (value <= 0) return 1000000;
  const power = Math.pow(10, Math.floor(Math.log10(value)));
  const scaled = value / power;
  const step = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;
  return step * power;
}

// Batang horizontal, dipakai di Dashboard dan Laporan.
export function drawCategoryBars(canvas, rows) {
  const { ctx, width, height } = fit(canvas);
  const items = rows.slice(0, 7);
  if (!items.length) {
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran di bulan ini.', width / 2, height / 2);
    return;
  }
  const max = niceCeiling(Math.max(...items.map((r) => r.amount)));
  const left = Math.min(108, width * 0.34);
  const right = 52;
  const top = 12;
  const gap = (height - top - 10) / items.length;
  const barH = Math.max(8, Math.min(20, gap * 0.52));

  items.forEach((row, i) => {
    const y = top + i * gap;
    const label = row.name.length > 14 ? row.name.slice(0, 13) + '…' : row.name;
    ctx.fillStyle = INK;
    ctx.textAlign = 'right';
    ctx.fillText(label, left - 8, y + barH / 2 + 4);
    ctx.fillStyle = '#f1f3eb';
    ctx.beginPath();
    ctx.roundRect(left, y, width - left - right, barH, 5);
    ctx.fill();
    const len = Math.max(3, (row.amount / max) * (width - left - right));
    ctx.fillStyle = row.color;
    ctx.beginPath();
    ctx.roundRect(left, y, len, barH, 5);
    ctx.fill();
    ctx.fillStyle = '#53665a';
    ctx.textAlign = 'left';
    const compact = row.amount >= 1000000 ? (row.amount / 1000000).toFixed(1).replace('.', ',') + ' jt' : Math.round(row.amount / 1000) + ' rb';
    ctx.fillText(compact, width - right + 6, y + barH / 2 + 4);
  });
}

// Garis tren pemasukan vs pengeluaran. Titik dan labelnya selalu terlihat.
export function drawTrend(canvas, months, series) {
  const { ctx, width, height } = fit(canvas);
  const padL = 45, padR = 12, padT = 20, padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = niceCeiling(Math.max(1, ...series.income, ...series.expense));
  const x = (i) => padL + (i / Math.max(1, months.length - 1)) * plotW;
  const y = (v) => padT + plotH - (v / max) * plotH;

  ctx.strokeStyle = GRID;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  ctx.fillStyle = MUTED;
  for (let i = 0; i <= 3; i++) {
    const gy = padT + (i / 3) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(width - padR, gy);
    ctx.stroke();
    const val = max * (1 - i / 3);
    ctx.fillText(val >= 1000000 ? (val / 1000000).toFixed(0) + 'jt' : Math.round(val / 1000) + 'rb', padL - 6, gy + 4);
  }

  months.forEach((m, i) => {
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    ctx.fillText(m, x(i), height - 9);
  });

  const line = (values, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    values.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.stroke();
    values.forEach((v, i) => {
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.arc(x(i), y(v), 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  };

  line(series.income, '#2f7d5b');
  line(series.expense, '#c8623a');

  ctx.textAlign = 'left';
  ctx.fillStyle = '#2f7d5b';
  ctx.fillRect(padL + 2, 4, 9, 3);
  ctx.fillText('Masuk', padL + 15, 9);
  ctx.fillStyle = '#c8623a';
  ctx.fillRect(padL + 66, 4, 9, 3);
  ctx.fillText('Keluar', padL + 79, 9);
}
