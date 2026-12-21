/* =====================================================================
   KONFIGURASI BUKU POP-UP INTERAKTIF  —  HANYA FILE INI YANG PERLU DIEDIT
   ---------------------------------------------------------------------
   Untuk proyek/mata pelajaran lain:
   1. Taruh video baru di folder  media/video/
   2. Ubah identitas, warna, dan daftar video di bawah ini
   3. Simpan, lalu buka index.html di browser
   Jumlah video & jumlah halaman dihitung OTOMATIS dari daftar "video".
   ===================================================================== */
window.BOOK_CONFIG = {

  /* ---------- 1. IDENTITAS ---------- */
  identitas: {
    judul:        "Bangun Datar",
    mataPelajaran:"Matematika",
    topik:        "Mengenal Bangun Datar",
    kelas:        "",            // isi sesuai kebutuhan; kosong "" = tidak ditampilkan
    fase:         "",
    semester:     "",
    jenjang:      "SD/MI",
    pembuat:      "Nama Pembuat" // ganti dengan nama Anda
  },

  /* ---------- 2. TAMPILAN ---------- */
  tampilan: {
    // "auto" = ikuti rasio asli video. Atau isi manual, mis. "16:9", "4:3", "9:16"
    rasio: "auto",

    warna: {
      utama:  "#8B5CD6",  // warna tombol panah & aksen (ikuti sampul buku)
      aksen:  "#FF7AB6",  // penanda halaman aktif
      latar1: "#DDEBFF",  // latar belakang (atas)
      latar2: "#F1E4FF",  // latar belakang (bawah)
      teks:   "#3B2A63"   // warna teks antarmuka
    },

    font: {
      judul: "'Baloo 2', 'Fredoka', 'Nunito', 'Trebuchet MS', system-ui, sans-serif",
      isi:   "'Nunito', 'Trebuchet MS', system-ui, sans-serif",
      // Opsional, agar font tampil offline: taruh file di media/fonts/ lalu isi
      // mis. "media/fonts/Baloo2.woff2" dan "Baloo 2" pada namaFont.
      fileFont: "",
      namaFont: ""
    },

    // Opsional: gambar latar, mis. "media/images/latar.jpg". Kosongkan untuk gradien warna.
    gambarLatar: "",

    tampilkanHeader: true      // false = sembunyikan judul di atas buku
  },

  /* ---------- 3. MEDIA ---------- */
  media: {
    folder: "media/video/",    // folder video
    fps: 24,                   // frame per detik video (dipakai untuk berhenti di frame terakhir)
    audio: true,               // false = sembunyikan tombol mute
    /* Cara tombol KIRI bekerja (tidak ada video mundur):
       "still"   = langsung menampilkan halaman sebelumnya (frame asli video, aman)
       "reverse" = memutar mundur video transisi yang sama (percobaan, tanpa suara) */
    modeMundur: "still"
  },

  /* ---------- 4. URUTAN VIDEO ----------
     Urutan di sini = urutan perpindahan halaman.
     Setiap video = satu perpindahan dari halaman ke-n menuju halaman ke-(n+1).
     Jangan menggandakan atau mengarang file: tulis hanya file yang ada di folder media. */
  video: [
    { file: "01_VID_DATAR_1.mp4"  },   // Sampul depan membuka -> Halaman 2
    { file: "02_VID_DATAR_2.mp4"  },   // Halaman 2 (Ayo Mengenal Bangun Datar) -> Halaman 3
    { file: "03_VID_DATAR_3.mp4"  },   // Halaman 3 (Persegi)         -> Halaman 4
    { file: "04_VID_DATAR_5.mp4"  },   // Halaman 4 (Persegi Panjang) -> Halaman 5
    { file: "05_VID_DATAR_6.mp4"  },   // Halaman 5 (Lingkaran)       -> Halaman 6
    { file: "06_VID_DATAR_7.mp4"  },   // Halaman 6 (Segitiga)        -> Sampai Jumpa
    { file: "07_LAST_VIDEO.mp4"   }    // Sampai Jumpa                -> Sampul belakang
  ],

  /* ---------- 5. LABEL HALAMAN (indikator) ----------
     Harus berjumlah (jumlah video + 1). Jika kosong [] atau jumlahnya tidak cocok,
     label dibuat otomatis: SAMPUL DEPAN | HALAMAN 1 | ... | SAMPUL BELAKANG */
  halaman: [
    "Sampul Depan",
    "Halaman 2",
    "Halaman 3",
    "Halaman 4",
    "Halaman 5",
    "Halaman 6",
    "Sampai Jumpa",
    "Sampul Belakang"
  ]
};
