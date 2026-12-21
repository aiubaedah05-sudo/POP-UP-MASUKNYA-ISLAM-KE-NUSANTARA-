/* =====================================================================
   MESIN BUKU POP-UP INTERAKTIF  (tidak perlu diedit — ubah config.js)
   Model: N video = N perpindahan  ->  N+1 "keadaan halaman" (state 0..N)
     state s -> s+1  : memutar video[s] dari awal sampai habis (berhenti di frame akhir)
     state s -> s-1  : menampilkan frame asli (lihat config.media.modeMundur)
   Tidak ada autoplay; hanya satu video bergerak dalam satu waktu.
   ===================================================================== */
(() => {
  'use strict';

  const C = window.BOOK_CONFIG;
  if (!C) { document.body.textContent = 'config.js tidak ditemukan.'; return; }

  const $ = (id) => document.getElementById(id);
  const el = {
    app: $('app'), topbar: $('topbar'), title: $('bookTitle'), meta: $('bookMeta'), credit: $('credit'),
    slot: $('bookSlot'), book: $('book'), videos: $('videos'), loader: $('loader'), loaderText: $('loaderText'),
    prev: $('btnPrev'), next: $('btnNext'), mute: $('btnMute'), full: $('btnFull'),
    indicator: $('indicator'), toast: $('toast')
  };

  const ident = C.identitas || {}, look = C.tampilan || {}, media = C.media || {};
  const list = Array.isArray(C.video) ? C.video : [];
  const N = list.length;                       // jumlah video = jumlah perpindahan
  const FPS = media.fps > 0 ? media.fps : 24;
  const BACK_MODE = media.modeMundur === 'reverse' ? 'reverse' : 'still';

  /* ---------- tema & identitas ---------- */
  const rs = document.documentElement.style;
  const w = look.warna || {};
  if (w.utama)  rs.setProperty('--primary', w.utama);
  if (w.aksen)  rs.setProperty('--accent', w.aksen);
  if (w.latar1) rs.setProperty('--bg1', w.latar1);
  if (w.latar2) rs.setProperty('--bg2', w.latar2);
  if (w.teks)   rs.setProperty('--text', w.teks);
  const f = look.font || {};
  if (f.judul) rs.setProperty('--font-title', f.judul);
  if (f.isi)   rs.setProperty('--font-body', f.isi);
  if (f.fileFont && f.namaFont && 'FontFace' in window) {
    new FontFace(f.namaFont, `url(${f.fileFont})`).load()
      .then((ff) => document.fonts.add(ff)).catch(() => {});
  }
  if (look.gambarLatar) {
    document.body.style.backgroundImage = `url("${look.gambarLatar}")`;
    document.body.classList.add('has-bg-image');
  }
  if (look.tampilkanHeader === false) el.topbar.classList.add('is-hidden');

  const metaParts = [
    ident.mataPelajaran, ident.topik,
    ident.kelas ? 'Kelas ' + ident.kelas : '',
    ident.fase ? 'Fase ' + ident.fase : '',
    ident.semester ? 'Semester ' + ident.semester : '',
    ident.jenjang
  ].filter(Boolean);
  el.title.textContent = ident.judul || 'Buku Pop-Up';
  el.meta.textContent = metaParts.join(' · ');
  el.credit.textContent = ident.pembuat ? 'Dibuat oleh ' + ident.pembuat : '';
  document.title = (ident.judul || 'Buku Pop-Up') + ' — Buku Pop-Up Interaktif';

  /* ---------- label halaman ---------- */
  function buildLabels() {
    const given = Array.isArray(C.halaman) ? C.halaman : [];
    if (given.length === N + 1) return given.slice();
    if (given.length) console.warn(`[config] "halaman" berisi ${given.length} label, seharusnya ${N + 1}. Memakai label otomatis.`);
    const out = [];
    for (let s = 0; s <= N; s++) out.push(s === 0 ? 'Sampul Depan' : s === N ? 'Sampul Belakang' : 'Halaman ' + s);
    return out;
  }
  const labels = buildLabels();

  /* ---------- keadaan ---------- */
  const clips = [];
  let state = 0, busy = true, zTop = 1, ratio = 16 / 9;
  let muted = false, ready = false;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const raf2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  function toast(msg, ms = 5000) {
    el.toast.textContent = msg; el.toast.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { el.toast.hidden = true; }, ms);
  }

  /* ---------- ukuran buku (rasio asli video, tidak terpotong) ---------- */
  function parseRatio(s) {
    const m = /^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/.exec(String(s || '').trim());
    return m ? parseFloat(m[1]) / parseFloat(m[2]) : null;
  }
  function fit() {
    const r = el.slot.getBoundingClientRect();
    if (!r.width || !r.height) return;
    let bw = r.width, bh = bw / ratio;
    if (bh > r.height) { bh = r.height; bw = bh * ratio; }
    el.book.style.width = Math.floor(bw) + 'px';
    el.book.style.height = Math.floor(bh) + 'px';
  }
  new ResizeObserver(fit).observe(el.slot);
  window.addEventListener('resize', fit);

  /* ---------- pembuatan elemen video ---------- */
  list.forEach((item, i) => {
    const v = document.createElement('video');
    v.className = 'clip';
    v.preload = 'auto';
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.disablePictureInPicture = true;
    v.controls = false; v.loop = false; v.autoplay = false;
    v.tabIndex = -1;
    v.dataset.index = i;
    v.dataset.file = item.file;
    v.src = (media.folder || '') + item.file + '#t=0.001';
    el.videos.appendChild(v);
    clips.push(v);
  });

  function ensureReady(v) {
    return new Promise((resolve, reject) => {
      if (v.error) return reject(new Error('Video tidak dapat dimuat: ' + v.dataset.file));
      if (v.readyState >= 2) return resolve();
      const ok = () => { cleanup(); resolve(); };
      const bad = () => { cleanup(); reject(new Error('Video tidak dapat dimuat: ' + v.dataset.file)); };
      const cleanup = () => { v.removeEventListener('loadeddata', ok); v.removeEventListener('error', bad); };
      v.addEventListener('loadeddata', ok); v.addEventListener('error', bad);
    });
  }

  const endTime = (v) => Math.max(0, (v.duration || 0) - 1 / FPS);

  function seekTo(v, t) {
    return new Promise((resolve) => {
      if (Math.abs(v.currentTime - t) < 0.001 && !v.seeking) return resolve();
      let done = false;
      const fin = () => { if (done) return; done = true; v.removeEventListener('seeked', fin); resolve(); };
      v.addEventListener('seeked', fin);
      v.currentTime = t;
      setTimeout(fin, 2500);                  // pengaman bila 'seeked' tidak datang
    });
  }

  function firstFrame(v) {
    return new Promise((resolve) => {
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(() => fin());
      else v.addEventListener('timeupdate', fin, { once: true });
      setTimeout(fin, 700);
    });
  }

  function ended(v) {
    return new Promise((resolve) => {
      if (v.ended) return resolve();
      v.addEventListener('ended', () => resolve(), { once: true });
    });
  }

  function stopAll(except) {
    clips.forEach((c) => { if (c !== except && !c.paused) c.pause(); });
  }

  /* Tampilkan klip tertentu di atas yang lain (tanpa layar hitam: klip lama tetap di bawah) */
  async function activate(idx, fade) {
    const v = clips[idx];
    const olds = clips.filter((c) => c !== v && c.classList.contains('active'));
    v.classList.toggle('nofade', !fade);
    v.style.zIndex = ++zTop;
    v.classList.add('active');
    if (fade) await sleep(300);
    olds.forEach((o) => { o.classList.add('nofade'); o.classList.remove('active'); o.style.zIndex = 0; });
  }

  /* Tampilkan keadaan halaman s sebagai gambar diam (frame asli video) */
  async function showStill(s, fade) {
    const idx = s === 0 ? 0 : s - 1;
    const v = clips[idx];
    await ensureReady(v);
    v.pause();
    await seekTo(v, s === 0 ? 0 : endTime(v));
    await raf2();
    await activate(idx, fade);
  }

  /* ---------- antarmuka ---------- */
  function renderIndicator() {
    el.indicator.innerHTML = '';
    labels.forEach((text, i) => {
      const c = document.createElement('span');
      c.className = 'chip' + (i === state ? ' current' : i < state ? ' visited' : '');
      c.textContent = text;
      c.title = text;
      if (i === state) c.setAttribute('aria-current', 'page');
      el.indicator.appendChild(c);
    });
  }
  function updateUI() {
    el.prev.disabled = busy || state <= 0;
    el.next.disabled = busy || state >= N;
    el.prev.classList.toggle('busy', busy && ready);
    el.next.classList.toggle('busy', busy && ready);
    renderIndicator();
  }

  /* ---------- navigasi ---------- */
  async function goNext() {
    if (busy || !ready || state >= N) return;
    busy = true; updateUI();
    const v = clips[state];
    try {
      await ensureReady(v);
      stopAll(v);
      await seekTo(v, 0);
      v.muted = muted;
      await v.play();
      await firstFrame(v);
      await activate(state, false);           // klip yang bergerak langsung tampil (frame awal = frame akhir klip sebelumnya)
      await ended(v);                         // berhenti di frame terakhir, tidak lanjut otomatis
      state++;
    } catch (err) {
      console.error(err);
      v.pause();
      toast(err && err.name === 'NotAllowedError' ? 'Klik tombol panah sekali lagi untuk memutar video.' : (err.message || 'Video gagal diputar.'));
      try { await showStill(state, false); } catch (_) {}
    } finally {
      busy = false; updateUI();
    }
  }

  async function goPrev() {
    if (busy || !ready || state <= 0) return;
    busy = true; updateUI();
    const target = state - 1;
    try {
      stopAll();
      if (BACK_MODE === 'reverse') {
        const v = clips[state - 1];           // transisi yang membawa kita ke halaman ini
        await ensureReady(v);
        await seekTo(v, endTime(v));
        await activate(state - 1, false);
        await playReverse(v);
      } else {
        await showStill(target, true);
      }
      state = target;
    } catch (err) {
      console.error(err); toast(err.message || 'Gagal berpindah halaman.');
    } finally {
      busy = false; updateUI();
    }
  }

  function playReverse(v) {
    return new Promise((resolve) => {
      v.pause();
      const start = performance.now(), from = endTime(v);
      (function tick(now) {
        const t = Math.max(0, from - (now - start) / 1000);
        v.currentTime = t;
        if (t > 0) requestAnimationFrame(tick);
        else seekTo(v, 0).then(resolve);
      })(start);
    });
  }

  el.next.addEventListener('click', goNext);
  el.prev.addEventListener('click', goPrev);
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
  });

  /* ---------- suara ---------- */
  if (media.audio === false) el.mute.hidden = true;
  el.mute.addEventListener('click', () => {
    muted = !muted;
    clips.forEach((c) => { c.muted = muted; });
    $('icoSound').hidden = muted; $('icoMuted').hidden = !muted;
    el.mute.setAttribute('aria-label', muted ? 'Nyalakan suara' : 'Matikan suara');
  });

  /* ---------- layar penuh ---------- */
  const fsEl = el.app;
  const reqFS = fsEl.requestFullscreen || fsEl.webkitRequestFullscreen;
  const exitFS = document.exitFullscreen || document.webkitExitFullscreen;
  const fsActive = () => document.fullscreenElement || document.webkitFullscreenElement;
  if (!reqFS) el.full.hidden = true;
  el.full.addEventListener('click', () => {
    try {
      if (fsActive()) exitFS.call(document);
      else {
        const p = reqFS.call(fsEl);
        if (p && p.catch) p.catch(() => toast('Layar penuh tidak diizinkan oleh browser.'));
      }
    } catch (_) { toast('Layar penuh tidak didukung.'); }
  });
  function onFS() {
    const on = !!fsActive();
    $('icoEnter').hidden = on; $('icoExit').hidden = !on;
    el.full.setAttribute('aria-label', on ? 'Keluar layar penuh' : 'Layar penuh');
    setTimeout(fit, 60);
  }
  document.addEventListener('fullscreenchange', onFS);
  document.addEventListener('webkitfullscreenchange', onFS);

  /* ---------- pemuatan awal ---------- */
  async function init() {
    if (!N) { el.loaderText.textContent = 'Belum ada video di config.js'; return; }
    updateUI();
    let loaded = 0, failed = [];
    const tick = () => { el.loaderText.textContent = `Memuat video… ${loaded}/${N}`; };
    tick();
    await Promise.all(clips.map((v) => ensureReady(v).then(
      () => { loaded++; tick(); },
      () => { failed.push(v.dataset.file); }
    )));
    if (failed.length) {
      el.loaderText.textContent = 'Video tidak ditemukan: ' + failed.join(', ');
      console.error('Video gagal dimuat:', failed);
      if (failed.includes(list[0].file)) return;   // tanpa video pertama tidak ada halaman awal
      toast('Sebagian video gagal dimuat: ' + failed.join(', '), 9000);
    }
    const r = parseRatio(look.rasio);
    const v0 = clips[0];
    ratio = r || (v0.videoWidth && v0.videoHeight ? v0.videoWidth / v0.videoHeight : 16 / 9);
    fit();
    await showStill(0, false);
    await raf2();
    el.loader.classList.add('done');
    ready = true; busy = false; updateUI();
  }
  init();

  /* ---------- akses uji (dipakai pengujian otomatis; aman diabaikan) ---------- */
  window.__book = { get state() { return state; }, get busy() { return busy; }, N, labels, clips };
})();
