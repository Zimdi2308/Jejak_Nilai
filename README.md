# JejakNilai

Dashboard statis untuk membandingkan harga tiket dan rating destinasi, membaca komposisi kategori lima kota, mencari suasana dari deskripsi, serta memeriksa kualitas dan batas dataset.

## Menjalankan aplikasi

Persyaratan: Node.js 20.19+ dan pnpm.

```powershell
pnpm install
pnpm dev
```

Buka alamat lokal yang dicetak Vite. Untuk build dan preview produksi:

```powershell
pnpm build
pnpm preview
```

JSON hasil analisis sudah tersedia di `public/data`, jadi Python tidak diperlukan untuk menjalankan website. Jika tim mengubah data mentah dan memang ingin membuat ulang hasil analisis, jalankan pipeline melalui `pnpm data:build`.

## Sumber angka dan metode

Seluruh statistik yang ditampilkan aplikasi dibaca dari JSON di `public/data`: `meta.json`, `destinations.json`, `value.json`, `dna.json`, `search_index.json`, dan `audit.json`. UI tidak menyimpan angka analisis duplikat. Filter dan pencarian memakai JSON tersebut serta definisi metode yang ada di pipeline.

Dataset bersumber dari [Indonesia Tourism Destination oleh A_Prabowo di Kaggle](https://www.kaggle.com/datasets/aprabowo/indonesia-tourism-destination). Snapshot mencakup 437 destinasi di Jakarta, Bandung, Yogyakarta, Semarang, dan Surabaya; tanggal berkas dan akses disimpan dalam `meta.json`. Data audit pengguna hanya disajikan sebagai agregat. Harga dan rating merepresentasikan snapshot dataset, bukan informasi terkini atau ukuran kepuasan populasi.

## Struktur utama

- `src/pages/` berisi enam halaman: Beranda, Nilai, DNA Kota, Cari, Audit, dan Tentang Data.
- `src/components/` berisi layout, komponen visual bersama, dan detail destinasi.
- `src/search-engine.js` menerapkan pencarian TF–IDF dan cosine similarity sesuai indeks statis.
- `src/utils.js` memuat format angka dan fungsi statistik interaktif yang digunakan halaman analisis.
- `scripts/` dan `data/` berisi pipeline analisis serta data masukan dan hasil olahan.

Website menggunakan React Router `HashRouter`, memuat JSON statis dari hosting yang sama, dan tidak memerlukan backend, database, login, atau layanan API. Pencarian dan filter berjalan di browser. Fotografi hero berasal dari Wikimedia Commons; atribusi dan lisensi ditautkan di halaman Beranda.

## AI & Coding Dashboard Challenge 2026

[Paket pengumpulan versi 14 Desember 2026](pengumpulan/README.md) · [Demo](pengumpulan/DEMO.mp4) · [Tampilan](pengumpulan/TAMPILAN.md)
