/* =========================================================
   BANK RPH — simpan banyak RPH
   - Dalam pautan claude.ai : pangkalan data artifact (db)
   - Dalam fail tempatan     : storan pelayar (localStorage)
   ========================================================= */
{
  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const LS_KEY = 'bank-rph-v1';

  /* ---------- Templat ---------- */
  const TEMPLATE = () => ({
    mp: 'Pendidikan Kesihatan',
    kelas: '', tarikh: '', masa: '60 minit', bilMurid: '', guru: '',
    tema: 'Kesihatan Mental, Emosi dan Sosial',
    tajuk: 'Pengurusan Mental dan Emosi',
    sk: 'Kemahiran mengurus mental dan emosi dalam kehidupan harian (rujuk kod DSKP)',
    sp: 'Menerangkan cara mengurus emosi dan stres dengan berkesan; mengaplikasikan strategi pengurusan emosi dalam situasi harian (rujuk kod DSKP)',
    objektif: 'Menyatakan maksud kesihatan mental dan emosi dengan betul.\nMengenal pasti sekurang-kurangnya tiga tanda stres (fizikal, emosi, tingkah laku).\nMengaplikasikan sekurang-kurangnya dua strategi pengurusan emosi melalui main peranan.',
    kriteria: 'Menerangkan maksud kesihatan mental dengan ayat sendiri.\nMenyenaraikan 3 tanda stres dalam peta minda kumpulan.\nMenunjukkan 2 strategi (cth. pernafasan kotak, bercakap positif) dalam main peranan.\nMemperoleh sekurang-kurangnya 15/20 dalam kuiz.',
    emk: 'Nilai murni, Kreativiti dan inovasi, Teknologi maklumat (TMK)',
    nilai: 'Kasih sayang, hormat-menghormati, bertanggungjawab, toleransi',
    kbat: 'Mengaplikasi, menganalisis, menilai',
    pak21: 'Think-Pair-Share, Gallery Walk, Main Peranan',
    bbm: 'Video BBM, infografik (BBM gambar), kad situasi, laman web kuiz, kertas mahjong',
    aktiviti: [
      { langkah: 'Set Induksi (5 minit)', isi: 'Mengenal emosi', aktiviti: 'Guru menunjukkan gambar 6 emosi asas. Murid meneka emosi dan berkongsi bila kali terakhir mereka merasainya. Guru mengaitkan dengan tajuk hari ini.', catatan: 'BBM Gambar 1\nNilai: Keberanian' },
      { langkah: 'Langkah 1 (10 minit)', isi: 'Maksud kesihatan mental & emosi', aktiviti: 'Murid menonton video BBM. Secara Think-Pair-Share, murid membina definisi kesihatan mental dengan ayat sendiri. Guru merumus.', catatan: 'Video BBM\nPAK21: Think-Pair-Share' },
      { langkah: 'Langkah 2 (15 minit)', isi: 'Punca & tanda stres', aktiviti: 'Murid dalam kumpulan (4–5 orang) membina peta minda punca dan tanda stres (fizikal, emosi, tingkah laku). Hasil ditampal dan dilawati secara Gallery Walk.', catatan: 'Kertas mahjong, BBM Gambar 2\nKBAT: Menganalisis' },
      { langkah: 'Langkah 3 (15 minit)', isi: 'Strategi pengurusan emosi', aktiviti: 'Guru menunjukkan teknik BERHENTI dan pernafasan kotak. Semua murid mencuba pernafasan kotak. Setiap kumpulan menerima kad situasi dan melakonkan cara mengurus emosi dengan betul.', catatan: 'BBM Gambar 3 & 4, kad situasi\nKBAT: Mengaplikasi' },
      { langkah: 'Langkah 4 (10 minit)', isi: 'Pentaksiran', aktiviti: 'Murid menjawab kuiz 20 soalan dalam laman web secara individu. Guru membincangkan soalan yang banyak dijawab salah.', catatan: 'Laman web kuiz\nEMK: TMK' },
      { langkah: 'Penutup (5 minit)', isi: 'Rumusan & refleksi', aktiviti: 'Murid menyatakan satu strategi yang akan diamalkan minggu ini. Guru mengingatkan tempat mendapatkan bantuan (guru kaunseling, Talian Kasih 15999).', catatan: 'BBM Gambar 5\nNilai: Bertanggungjawab' }
    ],
    pentaksiran: 'Pemerhatian main peranan, hasil peta minda, kuiz dalam talian',
    pengayaan: 'Murid membina poster digital “5 Cara Tenangkan Diri”.',
    pemulihan: 'Murid melengkapkan lembaran kerja padanan emosi dan tanda stres dengan bimbingan guru.',
    refleksi: ''
  });
  const BLANK = () => {
    const t = TEMPLATE();
    Object.keys(t).forEach(k => { if (typeof t[k] === 'string' && k !== 'mp' && k !== 'masa') t[k] = ''; });
    t.aktiviti = [
      { langkah: 'Set Induksi (5 minit)', isi: '', aktiviti: '', catatan: '' },
      { langkah: 'Langkah 1', isi: '', aktiviti: '', catatan: '' },
      { langkah: 'Penutup (5 minit)', isi: '', aktiviti: '', catatan: '' }
    ];
    return t;
  };

  /* ---------- Storan ---------- */
  const store = {
    mode: 'local', db: null, downloads: null, canWrite: true, unsub: null,
    async init() {
      const inFrame = window.self !== window.top;
      // Tunggu sebentar jika dalam bingkai claude.ai
      for (let i = 0; i < 15 && inFrame && !(window.claude && window.claude.use); i++) {
        await new Promise(r => setTimeout(r, 200));
      }
      if (window.claude && typeof window.claude.use === 'function') {
        try {
          const [db, user, dl] = await Promise.all([
            window.claude.use('db'), window.claude.use('user'), window.claude.use('downloads')
          ]);
          this.downloads = dl;
          if (db) {
            this.db = db;
            this.mode = 'db';
            this.canWrite = user ? await user.canEdit() : false;
          }
        } catch (e) { /* guna storan tempatan */ }
      }
    },
    subscribe(onData, onError) {
      if (this.mode === 'db') {
        this.unsub = this.db.collection('rph').onSnapshot(
          snap => onData(snap.docs.map(d => ({ ...d.data(), id: d.id })), snap.metadata.fromCache),
          err => onError(err)
        );
      } else {
        onData(this.readLocal(), false);
      }
    },
    readLocal() {
      try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; }
    },
    writeLocal(list) {
      try { localStorage.setItem(LS_KEY, JSON.stringify(list)); return true; } catch { return false; }
    },
    async save(rec) {
      const clean = JSON.parse(JSON.stringify(rec));
      delete clean.id;
      if (this.mode === 'db') return this.db.doc('rph/' + rec.id).set(clean);
      const list = this.readLocal().filter(r => r.id !== rec.id);
      list.push({ ...clean, id: rec.id });
      if (!this.writeLocal(list)) throw new Error('Storan pelayar tidak tersedia');
    },
    async remove(id) {
      if (this.mode === 'db') return this.db.doc('rph/' + id).delete();
      this.writeLocal(this.readLocal().filter(r => r.id !== id));
    }
  };

  /* ---------- Keadaan ---------- */
  let items = [];          // semua RPH yang disimpan
  let current = null;      // RPH yang sedang dibuka
  let dirty = false, saving = false, timer = null;
  const $ = id => document.getElementById(id);
  const docEl = $('rphDoc');

  const newId = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hariDari = t => { if (!t) return ''; const d = new Date(t + 'T00:00:00'); return isNaN(d) ? '' : HARI[d.getDay()]; };
  const tarikhPapar = t => { if (!t) return ''; const [y, m, d] = t.split('-'); return `${d}/${m}/${y}`; };
  const label = r => r.tajuk || 'RPH tanpa tajuk';

  function setStatus(text, kind = '') {
    const s = $('rphStatus');
    s.textContent = text;
    s.className = 'rph-status ' + kind;
  }

  /* ---------- Senarai ---------- */
  function renderList() {
    const q = $('rphSearch').value.trim().toLowerCase();
    const sorted = [...items].sort((a, b) => (b.tarikh || '').localeCompare(a.tarikh || '') || (b.updatedAt || 0) - (a.updatedAt || 0));
    const shown = sorted.filter(r => !q || [r.tajuk, r.kelas, r.tarikh, tarikhPapar(r.tarikh), r.guru].join(' ').toLowerCase().includes(q));
    const box = $('rphList');
    box.innerHTML = '';
    if (current && !items.some(r => r.id === current.id)) shown.unshift(current); // draf belum disimpan
    if (!shown.length) {
      box.innerHTML = `<p class="muted small">${q ? 'Tiada RPH yang sepadan.' : 'Belum ada RPH disimpan.'}</p>`;
      return;
    }
    shown.forEach(r => {
      const b = document.createElement('button');
      b.className = 'rph-item' + (current && r.id === current.id ? ' on' : '');
      const t = document.createElement('b'); t.textContent = label(r);
      const m = document.createElement('span');
      const saved = items.some(x => x.id === r.id);
      m.textContent = [r.tarikh ? `${hariDari(r.tarikh)}, ${tarikhPapar(r.tarikh)}` : 'Tiada tarikh', r.kelas].filter(Boolean).join(' · ') + (saved ? '' : ' · draf');
      b.append(t, m);
      b.addEventListener('click', () => open(r.id));
      box.append(b);
    });
  }

  /* ---------- Penyunting ---------- */
  const field = (k, opts = {}) => {
    const v = esc(current[k]);
    const ro = store.canWrite ? '' : ' readonly';
    if (opts.area) return `<textarea class="f${opts.tall ? ' tall' : ''}" data-k="${k}" rows="${opts.rows || 2}" placeholder="${opts.ph || ''}"${ro}>${v}</textarea>`;
    return `<input class="f" data-k="${k}" type="${opts.type || 'text'}" value="${v}" placeholder="${opts.ph || ''}"${ro}>`;
  };

  function renderDoc() {
    if (!current) { docEl.innerHTML = '<p class="muted">Pilih RPH dari senarai.</p>'; return; }
    const ro = store.canWrite ? '' : ' readonly';
    const rows = current.aktiviti.map((a, i) => `
      <tr data-i="${i}">
        <td><textarea class="f" data-a="langkah" rows="2"${ro}>${esc(a.langkah)}</textarea></td>
        <td><textarea class="f" data-a="isi" rows="2"${ro}>${esc(a.isi)}</textarea></td>
        <td><textarea class="f" data-a="aktiviti" rows="3"${ro}>${esc(a.aktiviti)}</textarea></td>
        <td><textarea class="f" data-a="catatan" rows="2"${ro}>${esc(a.catatan)}</textarea>
          ${store.canWrite ? `<div class="row-tools">
            <button class="mini" data-act="up" title="Naik">↑</button>
            <button class="mini" data-act="down" title="Turun">↓</button>
            <button class="mini del" data-act="del" title="Buang langkah">✕</button></div>` : ''}
        </td>
      </tr>`).join('');

    docEl.innerHTML = `
      <h3 class="rph-title">RANCANGAN PENGAJARAN HARIAN<br><small>${esc((current.mp || '').toUpperCase())}</small></h3>
      <table class="rph-table info">
        <tr><th>Mata Pelajaran</th><td>${field('mp')}</td><th>Kelas</th><td>${field('kelas', { ph: 'cth. 2 Bestari' })}</td></tr>
        <tr><th>Tarikh</th><td>${field('tarikh', { type: 'date' })}<small class="hari" id="rphHari">${hariDari(current.tarikh)}</small></td><th>Masa</th><td>${field('masa', { ph: 'cth. 8.00–9.00 pagi' })}</td></tr>
        <tr><th>Bilangan Murid</th><td>${field('bilMurid', { ph: 'cth. 30' })}</td><th>Guru</th><td>${field('guru')}</td></tr>
        <tr><th>Tema / Unit</th><td colspan="3">${field('tema')}</td></tr>
        <tr><th>Tajuk</th><td colspan="3">${field('tajuk', { ph: 'Tajuk pelajaran' })}</td></tr>
        <tr><th>Standard Kandungan</th><td colspan="3">${field('sk', { area: true })}</td></tr>
        <tr><th>Standard Pembelajaran</th><td colspan="3">${field('sp', { area: true })}</td></tr>
      </table>

      <div class="rph-grid">
        <div><h4>Objektif Pembelajaran</h4><p class="muted small">Pada akhir PdP, murid dapat: (satu objektif setiap baris)</p>${field('objektif', { area: true, rows: 4 })}</div>
        <div><h4>Kriteria Kejayaan</h4><p class="muted small">Murid berjaya jika dapat: (satu kriteria setiap baris)</p>${field('kriteria', { area: true, rows: 4 })}</div>
      </div>

      <table class="rph-table meta">
        <tr><th>Elemen Merentas Kurikulum</th><td>${field('emk')}</td></tr>
        <tr><th>Nilai Murni</th><td>${field('nilai')}</td></tr>
        <tr><th>KBAT</th><td>${field('kbat')}</td></tr>
        <tr><th>PAK21</th><td>${field('pak21')}</td></tr>
        <tr><th>Bahan Bantu Mengajar</th><td>${field('bbm', { area: true })}</td></tr>
      </table>

      <h4>Aktiviti Pengajaran dan Pembelajaran</h4>
      <div class="table-scroll">
        <table class="rph-table steps-table">
          <thead><tr><th style="width:16%">Langkah / Masa</th><th style="width:20%">Isi Pelajaran</th><th>Aktiviti Guru &amp; Murid</th><th style="width:20%">Catatan</th></tr></thead>
          <tbody id="rphRows">${rows}</tbody>
        </table>
      </div>
      ${store.canWrite ? '<button class="btn btn-ghost sm" id="rphAddRow">＋ Tambah langkah</button>' : ''}

      <table class="rph-table meta">
        <tr><th>Pentaksiran</th><td>${field('pentaksiran', { area: true })}</td></tr>
        <tr><th>Pengayaan</th><td>${field('pengayaan', { area: true })}</td></tr>
        <tr><th>Pemulihan</th><td>${field('pemulihan', { area: true })}</td></tr>
        <tr><th>Refleksi</th><td>${field('refleksi', { area: true, rows: 3, ph: 'cth. 25/30 murid mencapai objektif. Aktiviti main peranan perlu lebih masa.' })}</td></tr>
      </table>`;
    docEl.querySelectorAll('textarea').forEach(grow);
  }

  function grow(t) {
    t.style.height = 'auto';
    if (t.scrollHeight) t.style.height = t.scrollHeight + 2 + 'px';   // 0 jika tab tersembunyi
  }
  // Apabila tab dibuka, kira semula ketinggian ruang teks
  document.addEventListener('pageshown', () => docEl.querySelectorAll('textarea').forEach(grow));

  /* Perubahan medan */
  docEl.addEventListener('input', e => {
    const t = e.target;
    if (!current || !t.classList.contains('f')) return;
    if (t.tagName === 'TEXTAREA') grow(t);
    if (t.dataset.k) {
      current[t.dataset.k] = t.value;
      if (t.dataset.k === 'tarikh') $('rphHari').textContent = hariDari(t.value);
    } else if (t.dataset.a) {
      const i = +t.closest('tr').dataset.i;
      current.aktiviti[i][t.dataset.a] = t.value;
    }
    touch();
  });

  /* Butang baris aktiviti */
  docEl.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !current) return;
    if (b.id === 'rphAddRow') {
      current.aktiviti.push({ langkah: `Langkah ${current.aktiviti.length}`, isi: '', aktiviti: '', catatan: '' });
    } else if (b.dataset.act) {
      const i = +b.closest('tr').dataset.i, A = current.aktiviti;
      if (b.dataset.act === 'del') { if (A.length <= 1) return; A.splice(i, 1); }
      if (b.dataset.act === 'up' && i > 0) [A[i - 1], A[i]] = [A[i], A[i - 1]];
      if (b.dataset.act === 'down' && i < A.length - 1) [A[i + 1], A[i]] = [A[i], A[i + 1]];
    } else return;
    renderDoc();
    touch();
  });

  /* ---------- Simpan automatik ---------- */
  function touch() {
    if (!store.canWrite) return;
    dirty = true;
    setStatus('Belum disimpan…', 'warn');
    clearTimeout(timer);
    timer = setTimeout(saveNow, 1200);
    renderListSoon();
  }
  let listTimer = null;
  function renderListSoon() { clearTimeout(listTimer); listTimer = setTimeout(renderList, 300); }

  // Semua simpanan dibuat satu demi satu (tiada simpanan bertindih)
  let queue = Promise.resolve();
  function saveNow() {
    clearTimeout(timer);
    if (!current || !store.canWrite) return;
    dirty = false;
    current.updatedAt = Date.now();
    const rec = JSON.parse(JSON.stringify(current));
    setStatus('Menyimpan…');
    saving = true;
    queue = queue.then(() => store.save(rec)).then(() => {
      const i = items.findIndex(r => r.id === rec.id);
      if (i >= 0) items[i] = rec; else items.push(rec);
      if (current && current.id === rec.id) setStatus(dirty ? 'Belum disimpan…' : 'Tersimpan ✓', dirty ? 'warn' : 'ok');
      renderList();
    }, err => {
      if (current && current.id === rec.id) dirty = true;
      const msg = err && err.code === 'quota_exceeded' ? 'Ruang simpanan penuh. Padam RPH lama.' : 'Gagal menyimpan. Cuba tekan Simpan semula.';
      setStatus(msg, 'err');
    }).finally(() => { saving = false; });
  }

  /* ---------- Tindakan ---------- */
  function open(id) {
    if (dirty) saveNow();
    const r = items.find(x => x.id === id) || (current && current.id === id ? current : null);
    if (!r) return;
    current = JSON.parse(JSON.stringify(r));
    renderDoc(); renderList();
    setStatus(items.some(x => x.id === id) ? 'Tersimpan ✓' : 'Draf — belum disimpan', items.some(x => x.id === id) ? 'ok' : 'warn');
    if (window.innerWidth < 920) docEl.scrollIntoView({ behavior: 'smooth' });
  }

  function create(base) {
    if (dirty) saveNow();
    const last = [...items].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
    current = { ...base, id: newId(), createdAt: Date.now() };
    if (last) { current.guru = current.guru || last.guru || ''; current.kelas = current.kelas || last.kelas || ''; }
    current.tarikh = new Date().toISOString().slice(0, 10);
    renderDoc(); renderList();
    if (store.canWrite) saveNow();
  }

  $('rphNew').addEventListener('click', () => create(TEMPLATE()));
  $('rphSave').addEventListener('click', () => saveNow());
  $('rphCopy').addEventListener('click', () => {
    if (!current) return;
    const copy = JSON.parse(JSON.stringify(current));
    copy.tajuk = (copy.tajuk || 'RPH') + ' (salinan)';
    copy.refleksi = '';
    create(copy);
  });
  $('rphSearch').addEventListener('input', renderList);

  /* Padam (dengan pengesahan) */
  $('rphDelete').addEventListener('click', () => {
    if (!current) return;
    $('rphModalText').textContent = `“${label(current)}”${current.tarikh ? ' (' + tarikhPapar(current.tarikh) + ')' : ''} akan dipadam dan tidak boleh dikembalikan.`;
    $('rphModal').classList.remove('hidden');
  });
  $('rphModalNo').addEventListener('click', () => $('rphModal').classList.add('hidden'));
  $('rphModalYes').addEventListener('click', async () => {
    $('rphModal').classList.add('hidden');
    const id = current.id;
    clearTimeout(timer); dirty = false;
    try {
      if (items.some(r => r.id === id)) await store.remove(id);
      items = items.filter(r => r.id !== id);
      const next = [...items].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
      current = next ? JSON.parse(JSON.stringify(next)) : null;
      if (!current) create(TEMPLATE()); else { renderDoc(); renderList(); setStatus('RPH dipadam', 'ok'); }
    } catch { setStatus('Gagal memadam. Cuba lagi.', 'err'); }
  });

  /* ---------- Muat turun & cetak ---------- */
  function lines(s) {
    const L = String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
    return L.length > 1 ? `<ol>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : esc(L[0] || '');
  }
  const br = s => esc(s).replace(/\n/g, '<br>');

  function exportHTML(r) {
    const tarikh = r.tarikh ? `${hariDari(r.tarikh)}, ${tarikhPapar(r.tarikh)}` : '';
    return `<!DOCTYPE html><html lang="ms"><head><meta charset="UTF-8"><title>RPH - ${esc(label(r))}</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#000;margin:24px;line-height:1.4}
  h1{text-align:center;font-size:14pt;margin:0 0 4px}h2{text-align:center;font-size:11pt;font-weight:normal;margin:0 0 16px;letter-spacing:.1em}
  h3{font-size:11pt;margin:16px 0 6px}
  table{width:100%;border-collapse:collapse;margin-bottom:10px}th,td{border:1px solid #444;padding:6px 8px;text-align:left;vertical-align:top}
  th{background:#e8e8e8;width:22%}.steps th{width:auto}ol{margin:0;padding-left:20px}
  .two{display:flex;gap:16px}.two>div{flex:1}tr{page-break-inside:avoid}
  @media print{body{margin:0}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<h1>RANCANGAN PENGAJARAN HARIAN</h1><h2>${esc((r.mp || '').toUpperCase())}</h2>
<table>
<tr><th>Mata Pelajaran</th><td>${esc(r.mp)}</td><th>Kelas</th><td>${esc(r.kelas)}</td></tr>
<tr><th>Tarikh / Hari</th><td>${esc(tarikh)}</td><th>Masa</th><td>${esc(r.masa)}</td></tr>
<tr><th>Bilangan Murid</th><td>${esc(r.bilMurid)}</td><th>Guru</th><td>${esc(r.guru)}</td></tr>
<tr><th>Tema / Unit</th><td colspan="3">${esc(r.tema)}</td></tr>
<tr><th>Tajuk</th><td colspan="3"><b>${esc(r.tajuk)}</b></td></tr>
<tr><th>Standard Kandungan</th><td colspan="3">${br(r.sk)}</td></tr>
<tr><th>Standard Pembelajaran</th><td colspan="3">${br(r.sp)}</td></tr>
</table>
<div class="two"><div><h3>Objektif Pembelajaran</h3><p>Pada akhir PdP, murid dapat:</p>${lines(r.objektif)}</div>
<div><h3>Kriteria Kejayaan</h3><p>Murid berjaya jika dapat:</p>${lines(r.kriteria)}</div></div>
<table>
<tr><th>Elemen Merentas Kurikulum</th><td>${esc(r.emk)}</td></tr>
<tr><th>Nilai Murni</th><td>${esc(r.nilai)}</td></tr>
<tr><th>KBAT</th><td>${esc(r.kbat)}</td></tr>
<tr><th>PAK21</th><td>${esc(r.pak21)}</td></tr>
<tr><th>Bahan Bantu Mengajar</th><td>${br(r.bbm)}</td></tr>
</table>
<h3>Aktiviti Pengajaran dan Pembelajaran</h3>
<table class="steps"><tr><th style="width:16%">Langkah / Masa</th><th style="width:20%">Isi Pelajaran</th><th>Aktiviti Guru &amp; Murid</th><th style="width:20%">Catatan</th></tr>
${(r.aktiviti || []).map(a => `<tr><td><b>${br(a.langkah)}</b></td><td>${br(a.isi)}</td><td>${br(a.aktiviti)}</td><td>${br(a.catatan)}</td></tr>`).join('')}
</table>
<table>
<tr><th>Pentaksiran</th><td>${br(r.pentaksiran)}</td></tr>
<tr><th>Pengayaan</th><td>${br(r.pengayaan)}</td></tr>
<tr><th>Pemulihan</th><td>${br(r.pemulihan)}</td></tr>
<tr><th>Refleksi</th><td style="height:60px">${br(r.refleksi)}</td></tr>
</table>
</body></html>`;
  }

  const fileName = r => ('RPH ' + (r.tarikh || '') + ' ' + (r.kelas || '') + ' ' + (r.tajuk || '')).trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').slice(0, 80) + '.html';

  $('rphDownload').addEventListener('click', async () => {
    if (!current) return;
    const html = exportHTML(current), name = fileName(current);
    if (store.downloads) {
      try { await store.downloads.save({ filename: name, data: html }); setStatus('Fail dimuat turun ✓', 'ok'); }
      catch (e) { if (e && e.code !== 'declined') setStatus('Muat turun tidak tersedia di sini.', 'err'); }
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  $('rphPrint').addEventListener('click', () => {
    if (!current) return;
    const w = window.open('', '_blank');
    if (!w) { setStatus('Tetingkap cetak disekat. Guna Muat Turun.', 'err'); return; }
    w.document.write(exportHTML(current));
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  });

  /* ---------- Mula ---------- */
  (async () => {
    await store.init();
    const inFrame = window.self !== window.top;
    if (inFrame) $('rphPrint').classList.add('hidden');            // cetak disekat dalam claude.ai
    if (inFrame && !store.downloads) $('rphDownload').classList.add('hidden');
    if (!store.canWrite) {
      ['rphNew', 'rphBlank', 'rphSave', 'rphCopy', 'rphDelete'].forEach(id => $(id).classList.add('hidden'));
    }
    $('rphWhere').textContent = store.mode === 'db'
      ? (store.canWrite ? '☁ Disimpan dalam talian — boleh dibuka dari mana-mana peranti.' : '👁 Paparan sahaja. Hanya pemilik boleh mengubah RPH.')
      : '💻 Disimpan dalam pelayar ini sahaja. Guna Muat Turun untuk simpan salinan.';

    let first = true;
    const loadTimer = setTimeout(() => { if (first) setStatus('Data belum dapat dicapai…', 'warn'); }, 10000);
    store.subscribe((list, fromCache) => {
      if (!fromCache) clearTimeout(loadTimer);
      items = list.filter(r => r && r.aktiviti);
      if (first) {
        first = false;
        const latest = [...items].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
        if (latest) { current = JSON.parse(JSON.stringify(latest)); renderDoc(); setStatus('Tersimpan ✓', 'ok'); }
        else if (store.canWrite) { current = { ...TEMPLATE(), id: newId(), createdAt: Date.now(), tarikh: new Date().toISOString().slice(0, 10) }; renderDoc(); setStatus('Draf — mula menaip untuk simpan', 'warn'); }
        else { current = null; renderDoc(); setStatus('Belum ada RPH'); }
      } else if (current) {
        // Kemas kini dari peranti lain jika tidak sedang disunting
        const remote = items.find(r => r.id === current.id);
        if (remote && !dirty && !saving && (remote.updatedAt || 0) > (current.updatedAt || 0) && !docEl.contains(document.activeElement)) {
          current = JSON.parse(JSON.stringify(remote)); renderDoc();
        }
      }
      renderList();
    }, () => { clearTimeout(loadTimer); setStatus('Tidak dapat memuatkan RPH dalam talian.', 'err'); });
  })();

  // Simpan sebelum tutup halaman
  window.addEventListener('beforeunload', () => { if (dirty) saveNow(); });
  $('rphBlank').addEventListener('click', () => create(BLANK()));
}
