// Halaman Pengaturan: identitas keluarga, target dana cadangan, ekspor/import JSON, dan kembalikan ke data contoh.
import { getState, getMonth, stateToJSON, exportFilename, totalsFor } from './store.js';
import { rupiah, monthLabel, escapeHtml } from './format.js';
import { pageHead } from './ui.js';

export function settingsPage(note = null) {
  const state = getState();
  const t = totalsFor();
  return `${pageHead({
    kicker: 'Data & preferensi',
    title: 'Pengaturan',
    lead: 'Buku ini sepenuhnya milik Anda. Data tidak pernah dikirim ke luar perangkat; cadangkan berkas JSON secara berkala.',
  })}

  <div class="settings-grid">
    <article class="panel">
      <div class="panel-head"><div><p class="kicker">Profil buku</p><h2>Keluarga & target</h2></div></div>
      <div class="form-stack">
        <label class="field"><span>Nama keluarga</span><input type="text" id="set-family" maxlength="60" value="${escapeHtml(state.familyName)}"></label>
        <label class="field"><span>Kota</span><input type="text" id="set-city" maxlength="40" value="${escapeHtml(state.city)}"></label>
        <label class="field"><span>Target dana cadangan (Rp)</span><input type="number" id="set-reserve" min="0" step="500000" value="${state.reserveTarget}"></label>
        <button type="button" class="btn primary" data-action="save-settings">Simpan pengaturan</button>
      </div>
    </article>

    <article class="panel">
      <div class="panel-head"><div><p class="kicker">Cadangkan dan pindahkan</p><h2>Ekspor / impor data</h2></div></div>
      <p class="panel-note">Ekspor menghasilkan berkas <strong>${exportFilename()}</strong> berisi seluruh transaksi, anggaran, dan pengaturan. Impor menggantikan seluruh isi buku dengan isi berkas tersebut.</p>
      <div class="button-row">
        <button type="button" class="btn primary" data-action="export">Unduh JSON</button>
        <label class="btn ghost file-btn">Pilih berkas JSON<input type="file" id="import-file" accept="application/json,.json"></label>
      </div>
      <p id="import-status" class="import-status ${note ? (note.ok ? 'ok' : 'bad') : ''}" role="status">${note ? escapeHtml(note.text) : ''}</p>
      <div class="divider"></div>
      <div class="danger-zone">
        <div><strong>Kembalikan data contoh</strong><p>Hapus semua transaksi dan anggaran Anda, lalu isi ulang dengan contoh keluarga di Bandung.</p></div>
        <button type="button" class="btn danger ghost" data-action="reset">Reset ke contoh</button>
      </div>
    </article>
  </div>

  <article class="panel">
    <div class="panel-head"><div><p class="kicker">Keadaan buku sekarang</p><h2>Ringkasan isi data</h2></div></div>
    <div class="stats-grid three compact">
      <article class="stat"><p class="stat-label">Total transaksi</p><p class="stat-value">${state.transactions.length}</p><p class="stat-note">di seluruh bulan yang tercatat</p></article>
      <article class="stat"><p class="stat-label">Bulan ${monthLabel(getMonth(), { long: true })}</p><p class="stat-value">${rupiah(t.income)}</p><p class="stat-note">pemasukan bulan yang sedang dibuka</p></article>
      <article class="stat"><p class="stat-label">Kategori dianggarkan</p><p class="stat-value">${Object.values(state.budgets).filter((v) => Number(v) > 0).length}</p><p class="stat-note">dari 8 kategori pengeluaran</p></article>
    </div>
    <p class="panel-note">Penyimpanan: browser localStorage dengan kunci <code>rumah-arus:state:v1</code>. Jika Anda menghapus riwayat browser, ekspor JSON adalah satu-satunya cadangan.</p>
  </article>`;
}
