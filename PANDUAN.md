# Panduan Singkat — Buku Pop-Up Interaktif

## Cara menjalankan
Buka `index.html` dengan Chrome, Edge, Firefox, atau Safari. Tidak perlu internet atau server.
Jangan pindahkan `index.html` terpisah dari folder `css`, `js`, `media`, dan `config.js`.
Untuk dipasang di web/hosting, unggah seluruh folder apa adanya.

## Cara memakai
- Tombol panah KANAN (atau tombol keyboard →): memutar video ke halaman berikutnya.
- Tombol panah KIRI (atau keyboard ←): kembali ke halaman sebelumnya.
- Ikon speaker: mute/unmute. Ikon kotak: layar penuh.
- Tidak ada autoplay; setiap video hanya berjalan setelah tombol diklik.

## Struktur folder
```
index.html     halaman utama (tidak perlu diedit)
config.js      SATU-SATUNYA file yang diedit untuk proyek baru
css/style.css  tampilan
js/app.js      mesin buku
media/video/   video animasi
media/images/  gambar latar (opsional)
media/fonts/   font lokal (opsional)
```

## Mengganti untuk proyek / mata pelajaran lain
1. Salin seluruh folder ini dan ganti namanya, mis. `IPAS_SIKLUS_AIR_INTERACTIVE_POPUP_BOOK`.
2. Hapus video lama di `media/video/`, lalu masukkan video baru (format MP4/H.264, disarankan).
   Beri awalan nomor agar urutannya jelas: `01_...mp4`, `02_...mp4`, dst.
3. Buka `config.js` dengan Notepad/VS Code, lalu ubah:
   - `identitas`: judul, mata pelajaran, topik, kelas, fase, semester, jenjang, nama pembuat.
   - `tampilan`: rasio (`"auto"` mengikuti video), warna tema, font, gambar latar.
   - `video`: daftar nama file sesuai urutan perpindahan halaman.
   - `halaman`: label indikator. Jumlahnya harus = jumlah video + 1
     (atau kosongkan `[]` agar dibuat otomatis: Sampul Depan, Halaman 1, ..., Sampul Belakang).
4. Simpan, lalu muat ulang `index.html` (Ctrl+F5).

Jumlah video dan jumlah halaman dihitung otomatis dari daftar `video`; tidak perlu diisi manual.

## Aturan urutan video
Satu video = satu perpindahan: video ke-1 membawa dari keadaan awal ke halaman berikutnya, dst.
Frame terakhir sebuah video sebaiknya sama dengan frame pertama video berikutnya agar mulus.

## Tombol KIRI
Karena tidak ada video mundur, `media.modeMundur`:
- `"still"` (bawaan): langsung menampilkan halaman sebelumnya dari frame asli video. Aman, tanpa animasi baru.
- `"reverse"`: memutar mundur video transisi yang sama (percobaan, tanpa suara, bisa kurang mulus).

## Pemecahan masalah
- Layar menampilkan "Video tidak ditemukan": nama file di `config.js` tidak sama dengan nama file di `media/video/`.
- Video tidak bersuara: cek ikon speaker dan volume perangkat.
- Font tidak berubah saat offline: taruh file font di `media/fonts/` lalu isi `fileFont` dan `namaFont`.
