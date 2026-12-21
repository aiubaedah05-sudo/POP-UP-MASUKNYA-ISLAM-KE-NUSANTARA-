/* ==========================================================================
   KONFIGURASI PROYEK  —  SATU-SATUNYA FILE YANG PERLU ANDA EDIT
   --------------------------------------------------------------------------
   Untuk mata pelajaran lain: ubah identitas, daftar video, dan tema di bawah.
   Jangan ubah js/app.js, index.html, atau css/style.css.
   Simpan file ini lalu muat ulang (refresh) index.html di browser.
   ========================================================================== */

window.BOOK_CONFIG = {

  /* ---------- 1. IDENTITAS BUKU ---------- */
  identitas: {
    judulBuku:     "Masuknya Islam ke Indonesia",
    mataPelajaran: "Sejarah",
    topikMateri:   "Teori Masuknya Islam ke Nusantara dan Saluran Penyebaran Islam",
    kelas:         "",      // contoh: "X"   (kosongkan "" bila tidak dipakai)
    fase:          "",      // contoh: "E"
    semester:      "",      // contoh: "1"
    jenjang:       "",      // contoh: "SMA"
    pembuat:       ""       // contoh: "Nama Guru / Tim Pengembang"
  },

  /* ---------- 2. VIDEO & URUTAN HALAMAN ----------
     Urutan di dalam daftar = urutan adegan. Setiap video adalah animasi
     perpindahan dari keadaan buku ke-N menuju keadaan buku ke-(N+1).
     Jumlah halaman dan jumlah video dihitung OTOMATIS dari daftar ini:
     tambah/hapus baris = tambah/hapus halaman. Tidak ada angka lain yang
     perlu diubah.                                                          */
  video: {
    folder: "media/",                 // folder tempat file video
    daftar: [
      { file: "sejarah_1.mp4", keterangan: "Sampul depan membuka menuju Halaman 1" },
      { file: "sejarah_2.mp4", keterangan: "Halaman 1 berpindah ke Halaman 2" },
      { file: "sejarah_3.mp4", keterangan: "Halaman 2 menutup menuju Sampul belakang" }
    ],
    videoTerakhirMenutupBuku: true,   // true  : video terakhir = penutupan ke sampul belakang
                                      // false : video terakhir = halaman isi biasa
    rasio: "auto",                    // "auto" (ikuti video asli), atau "16:9", "4:3", "9:16", dst.
    mulaiSenyap: false,               // true = suara mati saat dibuka
    tampilkanTombolSuara: true,       // tombol mute/unmute (video ini memiliki audio)
    tombolFullscreen: true,

    /* Perpindahan MUNDUR (panah kiri): tidak ada video mundur tersendiri, jadi
       tidak ada animasi baru yang dikarang. Tampilan berpindah dengan pudar
       halus ke halaman sebelumnya (gambar diam dari frame video asli).
       durasiPudarMs = lama pudar dalam milidetik.                            */
    durasiPudarMs: 500
  },

  /* ---------- 3. LABEL INDIKATOR HALAMAN ---------- */
  label: {
    sampulDepan:    "SAMPUL DEPAN",
    halaman:        "HALAMAN",        // menjadi "HALAMAN 1", "HALAMAN 2", ...
    sampulBelakang: "SAMPUL BELAKANG"
  },

  /* ---------- 4. TEMA TAMPILAN ---------- */
  tema: {
    warnaUtama:  "#0f5a3d",   // hijau tua (judul, aksen panel)
    warnaAksen:  "#e2b04a",   // emas (garis, teks judul)
    warnaTombol: "#14805a",   // warna tombol panah bulat 3D
    warnaTeks:   "#fbf3df",   // teks pada latar gelap
    warnaLatar1: "#3a2814",   // latar bagian terang (tengah)
    warnaLatar2: "#0c1f17",   // latar bagian gelap (tepi)
    gambarLatar: "",          // contoh: "media/latar.jpg"  ("" = pakai gradasi warna)
    fontJudul:   "Georgia, 'Palatino Linotype', 'Book Antiqua', serif",
    fontIsi:     "'Segoe UI', system-ui, -apple-system, Roboto, Arial, sans-serif"
  },

  /* ---------- 5. TEKS ANTARMUKA ---------- */
  teks: {
    subjudul:   "Buku Pop-Up Interaktif",
    labelKelas: "Kelas",
    labelFase:  "Fase",
    labelSemester: "Semester",
    labelPembuat:  "Dibuat oleh",
    petunjuk:   "Klik tombol panah atau tekan panah kiri/kanan di papan ketik",
    memuat:     "Memuat buku…",
    berikutnya: "Halaman berikutnya",
    sebelumnya: "Halaman sebelumnya",
    suaraMati:  "Suara mati",
    suaraHidup: "Suara hidup",
    layarPenuh: "Layar penuh",
    keluarLayarPenuh: "Keluar layar penuh",
    errorVideo: "Video tidak dapat dimuat. Periksa nama file di js/config.js dan pastikan file ada di folder media/:"
  }
};
