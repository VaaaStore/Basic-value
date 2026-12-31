# Progress Project Web Presentasi UMKM

## Status

**Upgrade UI/UX dan motion telah diimplementasikan pada project statis.** Isi presentasi dipertahankan; perubahan berfokus pada presentasi visual, transisi, gerakan stiker, dan kontrol navigasi.

## Baseline yang dipertahankan

- 9 slide dengan urutan yang sama: Judul, Anggota, Profil UMKM, Dokumentasi, Peluang Usaha, Kolaborasi Kampus, Tantangan & Solusi, Kesimpulan, dan Penutup.
- Seluruh teks, nama anggota, NIM, data UMKM, foto, keterangan foto, dan tautan Google Drive.
- Empat file meme asli: `bersiaplah.webp`, `ijin-tampil.webp`, `random-kid.webp`, dan `son-baby.webp`.
- Font lokal Space Grotesk dan DM Sans.
- Kanvas presentasi 1280 × 720 dan struktur HTML/CSS/JavaScript tanpa framework.

## Perubahan upgrade

### UI/UX

- Mempertahankan palet marun, krem, merah, dan kuning.
- Memperhalus hierarki tipografi, jarak, kartu, foto, tombol, bayangan, dan latar slide.
- Memperbarui kontrol navigasi menjadi pill yang lebih kontras, dengan indikator progres slide.
- Menambahkan indikator fokus keyboard dan state tombol nonaktif yang lebih jelas.

### Motion design

- Menambahkan `resources/motion.js` sebagai lapisan transisi.
- Menambahkan 8 pasangan morph yang disesuaikan dengan komposisi slide UMKM.
- Morph mengambil elemen DOM yang sudah ada; tidak mengganti isi atau membuat ulang materi menjadi SVG.
- Transisi memiliki durasi dinamis berdasarkan jarak dan perubahan ukuran objek.
- Navigasi mundur menggunakan pasangan morph yang sama dengan arah berlawanan.
- Jika pasangan elemen tidak tersedia, animasi menggunakan crossfade.
- Pengguna yang mengaktifkan `prefers-reduced-motion` mendapatkan perpindahan langsung tanpa morph.

### Meme sticker

- Empat aset meme asli dipertahankan dan digunakan pada seluruh 9 slide.
- Setiap stiker memiliki ritme floating yang sedikit berbeda.
- Stiker pada slide sebelumnya ikut bergerak menuju posisi stiker slide berikutnya saat transisi.
- Stiker tetap dekoratif, tidak menerima interaksi klik, dan menggunakan `alt=""`.

### Navigasi

- Tombol sebelumnya/berikutnya, keyboard, swipe, URL hash, dan fullscreen dipertahankan.
- Menambahkan Home dan End untuk menuju slide pertama/terakhir.
- Menambahkan guard untuk pointer swipe dan penanganan kegagalan fullscreen.
- Transisi yang sedang berjalan dibatalkan dengan aman ketika navigasi baru dimulai.

## Berkas utama

```text
index.html
resources/
├── deck.js
├── motion.js
└── styles.css
```

## Verifikasi yang dilakukan

- `node --check resources/deck.js` — lulus.
- `node --check resources/motion.js` — lulus.
- Parsing CSS — tidak ditemukan syntax error.
- Struktur HTML dihitung: 9 slide.
- Setiap slide memiliki elemen stiker meme: 9 elemen.
- Referensi aset lokal diperiksa: tidak ada file lokal yang hilang.
- Tautan Google Drive diperiksa tetap sama.
- Teks terlihat dibandingkan terhadap HTML sumber: seluruh 90 bagian teks identik.
- Chromium headless dengan aset tertanam di dokumen uji: 8 transisi maju dan 8 transisi mundur lulus.
- Uji navigasi cepat, pembatalan transisi, dan reduced-motion lulus.
- Tidak ada JavaScript page error selama pengujian.
- Pratinjau statis 9 halaman dibuat untuk pemeriksaan layout.

## Batas pengujian

- Uji dilakukan pada Chromium headless; belum dilakukan pengujian fisik pada proyektor, layar sentuh, atau perangkat HP.
- Belum dilakukan uji lintas-browser Firefox dan Edge.
- Pengujian browser memakai dokumen in-memory dengan aset lokal tertanam karena pembukaan URL lokal dibatasi oleh lingkungan kerja; folder hasil tetap menggunakan referensi aset relatif.
- Izin akses folder Google Drive tetap bergantung pada akun dan pengaturan pemilik folder.

## Checklist uji manual sebelum presentasi

1. Buka `index.html` langsung di Chrome atau Edge.
2. Coba seluruh transisi dari slide 1 sampai slide 9.
3. Uji navigasi mundur dari slide 9 sampai slide 1.
4. Tekan tombol panah, PageUp/PageDown, Home, End, dan F.
5. Uji swipe pada perangkat layar sentuh.
6. Aktifkan pengaturan reduced motion dan pastikan perpindahan tetap nyaman.
7. Periksa posisi stiker pada resolusi proyektor yang akan digunakan.
8. Buka tautan Google Drive dan pastikan izin aksesnya sesuai.
