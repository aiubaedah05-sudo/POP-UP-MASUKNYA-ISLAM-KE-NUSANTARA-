/* ==========================================================================
   MESIN BUKU POP-UP INTERAKTIF  —  tidak perlu diedit.
   Semua identitas & pengaturan ada di js/config.js.

   Model: ada N video => N+1 "keadaan" buku (0 = sampul depan ... N = akhir).
     keadaan 0  : video[0] dijeda pada frame pertama
     keadaan k  : video[k-1] berhenti pada frame terakhir
   Panah kanan  : memutar video[s] (keadaan s -> s+1), berhenti di frame akhir.
   Panah kiri   : kembali ke keadaan s-1 (pudar halus ke gambar diam frame video asli).
   Tidak ada autoplay, tidak ada loop, hanya satu video bergerak pada satu waktu.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.BOOK_CONFIG;
  var $ = function (id) { return document.getElementById(id); };
  if (!C || !C.video || !C.video.daftar || !C.video.daftar.length) {
    document.body.innerHTML = '<p style="padding:2em;font:16px sans-serif">js/config.js tidak ditemukan atau daftar video kosong.</p>';
    return;
  }
  var I = C.identitas || {}, V = C.video, L = C.label || {}, T = C.tema || {}, U = C.teks || {};
  var list = V.daftar, N = list.length;

  /* ---------- Tema & identitas dari config ---------- */
  var root = document.documentElement.style;
  var map = { '--utama': T.warnaUtama, '--aksen': T.warnaAksen, '--tombol': T.warnaTombol, '--teks': T.warnaTeks,
              '--latar1': T.warnaLatar1, '--latar2': T.warnaLatar2, '--font-judul': T.fontJudul, '--font-isi': T.fontIsi };
  Object.keys(map).forEach(function (k) { if (map[k]) root.setProperty(k, map[k]); });
  if (T.gambarLatar) root.setProperty('--gambar', 'url("' + T.gambarLatar + '")');

  document.title = (I.judulBuku || 'Buku') + ' — ' + (U.subjudul || 'Buku Pop-Up Interaktif');
  $('eyebrow').textContent = [U.subjudul, I.mataPelajaran].filter(Boolean).join('  ·  ');
  $('judul').textContent = I.judulBuku || '';
  [
    I.topikMateri,
    I.kelas    && (U.labelKelas || 'Kelas') + ' ' + I.kelas,
    I.fase     && (U.labelFase || 'Fase') + ' ' + I.fase,
    I.semester && (U.labelSemester || 'Semester') + ' ' + I.semester,
    I.jenjang
  ].filter(Boolean).forEach(function (t) {
    var li = document.createElement('li'); li.textContent = t; $('chips').appendChild(li);
  });
  $('foot').textContent = [U.petunjuk, I.pembuat && (U.labelPembuat || 'Dibuat oleh') + ': ' + I.pembuat].filter(Boolean).join('   ·   ');
  $('loaderText').textContent = U.memuat || 'Memuat…';
  $('btnPrev').setAttribute('aria-label', U.sebelumnya || 'Sebelumnya');
  $('btnPrev').title = U.sebelumnya || 'Sebelumnya';
  $('btnNext').setAttribute('aria-label', U.berikutnya || 'Berikutnya');
  $('btnNext').title = U.berikutnya || 'Berikutnya';

  function setRatio(r) { if (r > 0.2 && r < 6) root.setProperty('--rasio', String(r)); }
  var rs = String(V.rasio || 'auto');
  if (rs !== 'auto') { var p = rs.split(/[:\/x]/); setRatio(parseFloat(p[0]) / parseFloat(p[1])); }

  /* ---------- Label halaman ---------- */
  function stateLabel(k) {
    if (k === 0) return L.sampulDepan || 'SAMPUL DEPAN';
    if (k === N && V.videoTerakhirMenutupBuku !== false) return L.sampulBelakang || 'SAMPUL BELAKANG';
    return (L.halaman || 'HALAMAN') + ' ' + k;
  }
  var pillEls = [];
  for (var k = 0; k <= N; k++) {
    var li = document.createElement('li'); li.textContent = stateLabel(k);
    $('pages').appendChild(li); pillEls.push(li);
  }

  /* ---------- Elemen video (satu per file, semua dimuat di awal) ---------- */
  var stage = $('stage'), cv = $('snap');
  var layers = [], failed = false;
  list.forEach(function (item) {
    var el = document.createElement('video');
    el.className = 'layer';
    el.preload = 'auto';
    el.autoplay = false; el.loop = false; el.controls = false;
    el.muted = !!V.mulaiSenyap;
    el.setAttribute('playsinline', ''); el.setAttribute('webkit-playsinline', '');
    el.setAttribute('disablepictureinpicture', ''); el.setAttribute('controlslist', 'nodownload noremoteplayback');
    el.setAttribute('aria-hidden', 'true');
    el.src = (V.folder || '') + item.file;
    el.addEventListener('error', function () { showError(item.file); });
    stage.insertBefore(el, cv);
    layers.push(el);
  });

  function showError(file) {
    failed = true;
    var e = $('err'); e.hidden = false;
    e.innerHTML = '';
    var t = document.createElement('div'); t.textContent = U.errorVideo || 'Video tidak dapat dimuat:'; e.appendChild(t);
    var c = document.createElement('code'); c.textContent = (V.folder || '') + file; e.appendChild(c);
    $('loader').classList.add('done');
  }

  /* ---------- Util ---------- */
  var s = 0, busy = false, muted = !!V.mulaiSenyap;
  var still = $('still'), mode = 'video', current = null;   // mode: 'still' (gambar diam) | 'video'
  var stills = [];                                          // frame diam tiap keadaan buku

  function ready(el) {
    return new Promise(function (res, rej) {
      if (el.readyState >= 2) return res();
      function ok() { off(); res(); }
      function bad() { off(); rej(new Error('video')); }
      function off() { el.removeEventListener('loadeddata', ok); el.removeEventListener('error', bad); }
      el.addEventListener('loadeddata', ok); el.addEventListener('error', bad);
    });
  }
  function seek(el, t) {
    return new Promise(function (res) {
      if (el.readyState >= 2 && !el.seeking && Math.abs(el.currentTime - t) < 0.01) return res();
      var to = setTimeout(done, 1500);
      function done() { clearTimeout(to); el.removeEventListener('seeked', done); res(); }
      el.addEventListener('seeked', done);
      el.currentTime = t;
    });
  }
  function paint(el) {              // tunggu sampai frame benar-benar tergambar
    return new Promise(function (res) {
      var d = false; function f() { if (!d) { d = true; res(); } }
      if (el.requestVideoFrameCallback) el.requestVideoFrameCallback(f);
      setTimeout(f, 160);
    });
  }
  function ended(el) {
    return new Promise(function (res, rej) {
      function ok() { off(); res(); }
      function bad() { off(); rej(new Error('video')); }
      function off() { el.removeEventListener('ended', ok); el.removeEventListener('error', bad); }
      el.addEventListener('ended', ok); el.addEventListener('error', bad);
      if (el.ended) ok();
    });
  }
  function playSafe(el) {
    var p = el.play();
    if (p && p.catch) return p.catch(function (err) {
      if (err && err.name === 'NotAllowedError') { setMuted(true); el.muted = true; return el.play(); }
      throw err;
    });
    return Promise.resolve();
  }
  function pauseAll(except) { layers.forEach(function (l) { if (l !== except && !l.paused) l.pause(); }); }

  /* layer video: hanya yang sedang bergerak yang tampil; sisanya tersembunyi */
  function hideLayers() { layers.forEach(function (l) { l.style.transition = 'none'; l.classList.remove('on', 'under'); }); current = null; }
  function showLayer(el) { hideLayers(); el.classList.add('on'); current = el; }

  /* rekam frame (video atau kanvas) menjadi kanvas baru */
  function grab(src) {
    var w = src.videoWidth || src.width, h = src.videoHeight || src.height; if (!w || !h) return null;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    try { c.getContext('2d').drawImage(src, 0, 0, w, h); } catch (e) { return null; }
    return c;
  }
  function drawStill(c) {
    still.width = c.width; still.height = c.height;
    still.getContext('2d').drawImage(c, 0, 0);
    still.style.transition = 'none'; still.style.opacity = '1'; mode = 'still';
  }
  /* kanvas "snap" menahan tampilan lama sementara tampilan baru disiapkan, lalu memudar */
  function holdOld() {
    var src = mode === 'still' ? still : current, g = src && grab(src);
    if (!g) return false;
    cv.width = g.width; cv.height = g.height; cv.getContext('2d').drawImage(g, 0, 0);
    cv.style.transition = 'none'; cv.style.opacity = '1'; return true;
  }
  function fadeOldOut(ms) {
    cv.style.transition = 'opacity ' + ms + 'ms ease';
    return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(function () { cv.style.opacity = '0'; setTimeout(r, ms + 40); }); }); });
  }
  /* video selesai: rekam frame terakhir aslinya sebagai gambar diam keadaan k */
  function freezeAt(k, el) {
    var g = grab(el);
    if (g) { stills[k] = g; drawStill(g); hideLayers(); }
    else { current = el; mode = 'video'; }        // cadangan: biarkan video di frame terakhir
  }

  /* pindah ke tampilan diam keadaan k dengan pudar halus */
  async function gotoStatic(k, ms) {
    pauseAll();
    var had = holdOld();
    if (stills[k]) { hideLayers(); drawStill(stills[k]); }
    else {                                        // cadangan bila gambar diam tidak tersedia
      var el = layers[k === 0 ? 0 : k - 1]; await ready(el);
      showLayer(el); mode = 'video'; still.style.opacity = '0';
      await seek(el, k === 0 ? 0 : Math.max(0, (el.duration || 0) - 0.02)); await paint(el);
    }
    if (had) await fadeOldOut(ms); else cv.style.opacity = '0';
  }

  /* ---------- Navigasi ---------- */
  async function goNext() {
    if (busy || failed || s >= N) return;
    busy = true; ui();
    var el = layers[s];
    try {
      pauseAll(el);
      await ready(el);
      await seek(el, 0);
      el.muted = muted;
      await playSafe(el);                         // dipicu klik pengguna (bukan autoplay)
      await paint(el);
      if (mode === 'still') {                     // video muncul di bawah gambar diam, gambar memudar
        showLayer(el); mode = 'video';
        still.style.transition = 'opacity 150ms ease'; still.style.opacity = '0';
      } else if (current && current !== el) {
        var prev = current; prev.classList.remove('on'); prev.classList.add('under');
        el.style.transition = 'opacity 150ms ease'; el.classList.add('on'); current = el;
        setTimeout(function () { prev.classList.remove('under'); }, 220);
      } else { showLayer(el); }
      await ended(el);
      s++;
      freezeAt(s, el);                            // berhenti di frame terakhir
    } catch (e) { showError(list[s].file); }
    busy = false; ui();
  }
  async function goPrev() {
    if (busy || failed || s <= 0) return;
    busy = true; ui();
    try {
      await gotoStatic(s - 1, Math.max(150, +V.durasiPudarMs || 500));
      s--;
    } catch (e) { showError(list[s - 1].file); }
    busy = false; ui();
  }

  function ui() {
    $('btnPrev').disabled = busy || s <= 0;
    $('btnNext').disabled = busy || s >= N;
    document.body.classList.toggle('busy', busy);
    pillEls.forEach(function (p, i) {
      p.className = i === s ? 'now' : (i < s ? 'done' : '');
      if (i === s) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
    });
  }

  $('btnNext').addEventListener('click', goNext);
  $('btnPrev').addEventListener('click', goPrev);
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
    else if ((e.key === 'f' || e.key === 'F') && V.tombolFullscreen !== false) toggleFs();
    else if ((e.key === 'm' || e.key === 'M') && V.tampilkanTombolSuara !== false) setMuted(!muted);
  });
  /* bila tab sempat disembunyikan saat video bergerak, lanjutkan (bukan memulai) */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && busy && current && current.paused && !current.ended && current.currentTime > 0) current.play().catch(function () {});
  });

  /* ---------- Suara ---------- */
  var bm = $('btnMute');
  function setMuted(m) {
    muted = !!m; layers.forEach(function (l) { l.muted = muted; });
    bm.classList.toggle('off', muted);
    var txt = muted ? (U.suaraMati || 'Suara mati') : (U.suaraHidup || 'Suara hidup');
    bm.setAttribute('aria-label', txt); bm.title = txt; bm.setAttribute('aria-pressed', String(muted));
  }
  if (V.tampilkanTombolSuara !== false) { bm.hidden = false; bm.addEventListener('click', function () { setMuted(!muted); }); }
  setMuted(muted);

  /* ---------- Layar penuh ---------- */
  var app = $('app'), bf = $('btnFs');
  var canFs = !!(app.requestFullscreen || app.webkitRequestFullscreen);
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function toggleFs() {
    if (!canFs) return;
    if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else (app.requestFullscreen || app.webkitRequestFullscreen).call(app);
  }
  function fsUi() {
    var on = !!fsEl(), txt = on ? (U.keluarLayarPenuh || 'Keluar layar penuh') : (U.layarPenuh || 'Layar penuh');
    bf.classList.toggle('off', on); bf.setAttribute('aria-label', txt); bf.title = txt;
  }
  if (V.tombolFullscreen !== false && canFs) { bf.hidden = false; bf.addEventListener('click', toggleFs); fsUi(); }
  document.addEventListener('fullscreenchange', fsUi);
  document.addEventListener('webkitfullscreenchange', fsUi);

  /* ---------- Mulai: tampilkan sampul depan (diam, TANPA autoplay) ---------- */
  ui();
  ready(layers[0]).then(function () {
    if (rs === 'auto' && layers[0].videoWidth) setRatio(layers[0].videoWidth / layers[0].videoHeight);
    return seek(layers[0], 0);
  }).then(function () {
    showLayer(layers[0]); mode = 'video';
    return paint(layers[0]);
  }).then(function () {
    var g = grab(layers[0]);
    if (g) { stills[0] = g; drawStill(g); hideLayers(); }
    $('loader').classList.add('done');
    ui();
  }).catch(function () { showError(list[0].file); });

  /* Bantuan pengujian/diagnosis (hanya baca) */
  window.__book = { state: function () { return { s: s, busy: busy, total: N, muted: muted, playing: layers.filter(function (l) { return !l.paused && !l.ended; }).length }; }, layers: layers };
})();
