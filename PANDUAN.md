# Panduan Singkat – Interactive Pop-Up Book (Template Universal)

## Cara menjalankan
1. Ekstrak seluruh folder (jangan memisahkan file dari foldernya).
2. Klik dua kali `index.html` → terbuka di browser (Chrome, Edge, Firefox, Safari). Tidak perlu internet.
3. Klik panah kanan untuk maju, panah kiri untuk mundur. Papan ketik: ← →, `F` layar penuh, `M` suara.

> Jika memakai server lokal, pilih yang mendukung HTTP Range (VS Code Live Server, `npx serve`, dll.).
> Membuka langsung `index.html` atau hosting biasa sudah aman.

## Struktur folder
```
[JUDUL]_INTERACTIVE_POPUP_BOOK/
├─ index.html        ← halaman aplikasi (tidak perlu diedit)
├─ css/style.css     ← gaya tampilan (tidak perlu diedit)
├─ js/config.js      ← ★ SATU-SATUNYA FILE YANG DIEDIT ★
├─ js/app.js         ← mesin buku (tidak perlu diedit)
├─ media/            ← semua video animasi
└─ PANDUAN.md
```

## Mengganti proyek untuk mata pelajaran lain
1. **Siapkan video** sesuai urutan adegan (sampul membuka → perpindahan halaman … → penutupan).
   Masukkan semuanya ke folder `media/` dengan nama jelas, mis. `biologi_1.mp4`, `biologi_2.mp4`.
2. Buka `js/config.js` dengan Notepad/VS Code, lalu ubah:
   - **identitas**: `judulBuku`, `mataPelajaran`, `topikMateri`, `kelas`, `fase`, `semester`, `jenjang`, `pembuat`
     (isi `""` bila tidak dipakai; bagian itu otomatis tidak ditampilkan).
   - **video.daftar**: satu baris per video, urut dari adegan pertama. Contoh:
     ```js
     { file: "biologi_1.mp4", keterangan: "Sampul depan membuka menuju Halaman 1" },
     { file: "biologi_2.mp4", keterangan: "Halaman 1 berpindah ke Halaman 2" },
     ```
     Jumlah video dan jumlah halaman **dihitung otomatis** dari daftar ini; indikator halaman ikut menyesuaikan.
   - **video.rasio**: `"auto"` (ikuti video), atau `"16:9"`, `"4:3"`, `"9:16"`.
   - **video.videoTerakhirMenutupBuku**: `true` bila video terakhir menutup ke sampul belakang.
   - **tema**: `warnaUtama`, `warnaAksen`, `warnaTombol`, `warnaTeks`, `warnaLatar1/2`, `fontJudul`, `fontIsi`,
     dan `gambarLatar` (mis. `"media/latar.jpg"`).
3. Simpan, lalu muat ulang browser. Ganti nama folder proyek menjadi `[JUDUL BARU]_INTERACTIVE_POPUP_BOOK`.

## Cara kerja navigasi
- Panah kanan memutar video perpindahan berikutnya, lalu **berhenti di frame terakhir**.
- Tidak ada autoplay, tidak ada loop, tidak ada perpindahan otomatis, hanya satu video bergerak pada satu waktu.
- Panah kiri kembali ke halaman sebelumnya dengan pudar halus ke frame asli video
  (tidak ada animasi baru yang dibuat karena tidak ada video mundur).
- Tombol dikunci selama animasi berjalan agar tidak ada klik ganda.

## Catatan teknis
- Video tidak diubah/di-encode ulang; file di `media/` identik dengan aslinya.
- Format yang paling kompatibel: MP4 (H.264 + AAC).
- Jika video tidak muncul, layar menampilkan nama file yang bermasalah. Periksa ejaan di `js/config.js`
  dan pastikan file ada di `media/`.
- Untuk dipasang di web: unggah seluruh folder apa adanya ke hosting statis (tanpa server khusus).
