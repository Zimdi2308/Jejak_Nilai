# JejakNilai — Merencanakan wisata sehari sesuai anggaran

**Nama tim** [NamaTim]<br>
**Perguruan tinggi** [NamaKampus]

## Masalah dan tujuan

Wisatawan sering membandingkan tiket tanpa memasukkan biaya antarjemput. Dengan Rp100.000, bagaimana memilih empat tujuan yang bisa dikunjungi dalam sehari? Apakah tiket mahal selalu diikuti rating tinggi?

## Data dan metode

Katalog Indonesia Tourism Destination oleh A_Prabowo bertanggal 21 Juli 2021 memuat 437 destinasi di lima kota dan enam kategori. Variabel utama meliputi nama, kota, harga, rating, koordinat dan durasi. Korelasi Spearman mengukur hubungan peringkat harga dengan rating.

Perencana memilih 25 titik per kota. Semua urutan dua hingga empat kunjungan dari titik awal diuji terhadap anggaran dan batas waktu 08.00–17.00. Biaya mencakup tiket satu orang dan jarak pulang pergi dikali tarif per km. Durasi kosong diisi 60 menit untuk simulasi dan setiap kunjungan mendapat jeda 10 menit.

## Visualisasi utama

Pilih Yogyakarta pada peta relief Jawa. Bandingkan tiga rute dari titik dan anggaran yang sama. Cari Monas untuk membuka detail Monumen Nasional.

**Perangkat yang digunakan.** Python, React, Vite, Three.js, MapLibre GL, Recharts dan OSRM.

[Sumber data dan berkas analisis](https://github.com/fiqgant/Jejak_Nilai/blob/main/pengumpulan/DATASET.md) · [Dashboard](https://fiqgant.github.io/Jejak_Nilai/)

<!-- halaman -->

## Hasil analisis

1. Sebanyak 137 dari 437 destinasi tercatat gratis (31,4%). Sebanyak 105 bertiket hingga Rp10.000 dengan rating minimal 4,6. Kedua kelompok dapat bertumpang tindih.
2. Hubungan harga dan rating lemah (Spearman −0,185). Median rating kelompok gratis dan kelompok di atas Rp30.000 sama-sama 4,5.
3. Dari Nol Kilometer Jl.Malioboro dengan empat tujuan, Rp100.000 dan tarif asumsi Rp3.000/km, rute hemat diperkirakan Rp15.073. Rute terpendek Rp25.905 dan rute rating tertinggi Rp47.072.

![Bandingkan tiga rute dari titik dan anggaran yang sama.](gambar/02-rute.png)

*Bandingkan tiga rute dari titik dan anggaran yang sama.*

## Rekomendasi

1. Bandingkan biaya total setiap rute. Pada contoh ini rute hemat menyisakan Rp84.927 yang bisa dialokasikan untuk makan, parkir dan cadangan.
2. Periksa tarif, akses dan jam buka ke pengelola. Utamakan verifikasi durasi pada 232 destinasi yang datanya kosong sebelum menetapkan jadwal.

<!-- halaman -->

## Membaca hasil di dashboard

![Diagram sebar dan median kelompok menunjukkan hubungan harga dengan rating.](gambar/05-harga.png)

*Diagram sebar dan median kelompok menunjukkan hubungan harga dengan rating.*

## Deklarasi penggunaan AI

| No. | Tools AI | Tujuan penggunaan | Bagian karya yang terkait |
|---|---|---|---|
| 1 | OpenAI Codex | Membantu desain, pemrograman, pengujian dan dokumentasi. | Peta 3D, pencarian, rute, PDF dan video. |
| 2 | Claude | Meninjau keterbacaan dan menyusun draf pertanyaan. | Antarmuka dan draf rekomendasi. |

[Kode sumber](https://github.com/fiqgant/Jejak_Nilai/tree/main) · [Video demo](https://github.com/fiqgant/Jejak_Nilai/blob/main/pengumpulan/DEMO.mp4)
