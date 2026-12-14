# JejakNilai — Merencanakan wisata sehari sesuai anggaran

## Presentasi 5 menit

**0.00–0.45 · Siapa yang menghadapi masalah ini?** Wisatawan sering membandingkan tiket tanpa memasukkan biaya antarjemput. Dengan Rp100.000, bagaimana memilih empat tujuan yang bisa dikunjungi dalam sehari? Apakah tiket mahal selalu diikuti rating tinggi?

**0.45–2.00 · Data dan keputusan analisis.** Katalog Indonesia Tourism Destination oleh A_Prabowo bertanggal 21 Juli 2021 memuat 437 destinasi di lima kota dan enam kategori. Variabel utama meliputi nama, kota, harga, rating, koordinat dan durasi. Korelasi Spearman mengukur hubungan peringkat harga dengan rating.

Perencana memilih 25 titik per kota. Semua urutan dua hingga empat kunjungan dari titik awal diuji terhadap anggaran dan batas waktu 08.00–17.00. Biaya mencakup tiket satu orang dan jarak pulang pergi dikali tarif per km. Durasi kosong diisi 60 menit untuk simulasi dan setiap kunjungan mendapat jeda 10 menit.

**2.00–4.00 · Tunjukkan angka pada grafik.**

1. Sebanyak 137 dari 437 destinasi tercatat gratis (31,4%). Sebanyak 105 bertiket hingga Rp10.000 dengan rating minimal 4,6. Kedua kelompok dapat bertumpang tindih.
2. Hubungan harga dan rating lemah (Spearman −0,185). Median rating kelompok gratis dan kelompok di atas Rp30.000 sama-sama 4,5.
3. Dari Nol Kilometer Jl.Malioboro dengan empat tujuan, Rp100.000 dan tarif asumsi Rp3.000/km, rute hemat diperkirakan Rp15.073. Rute terpendek Rp25.905 dan rute rating tertinggi Rp47.072.

**4.00–5.00 · Keputusan yang bisa diambil.**

1. Bandingkan biaya total setiap rute. Pada contoh ini rute hemat menyisakan Rp84.927 yang bisa dialokasikan untuk makan, parkir dan cadangan.
2. Periksa tarif, akses dan jam buka ke pengelola. Utamakan verifikasi durasi pada 232 destinasi yang datanya kosong sebelum menetapkan jadwal.

## Demo langsung 3 menit

**0.00–0.40.** Pilih Yogyakarta pada peta relief Jawa.

**0.40–1.40.** Bandingkan tiga rute dari titik dan anggaran yang sama. Pilih Paling hemat untuk melihat jalur, waktu kembali dan sisa anggaran.

**1.40–2.30.** Cari Monas untuk membuka detail Monumen Nasional. Diagram sebar dan median kelompok menunjukkan hubungan harga dengan rating.

**2.30–3.00.** Harga berasal dari 2021. Estimasi mengabaikan lalu lintas langsung, makan, parkir, tol dan tiket titik awal. Rute terbaik hanya berlaku pada kandidat yang diuji.

## Tanya jawab 5 menit

**Mengapa memilih metode ini?** Pencarian menyeluruh dapat membandingkan ketiga tujuan optimasi dengan batas uang, titik awal dan waktu yang sama.

**Apa yang paling mungkin membuat kesimpulan keliru?** Harga berasal dari 2021. Estimasi mengabaikan lalu lintas langsung, makan, parkir, tol dan tiket titik awal. Rute terbaik hanya berlaku pada kandidat yang diuji.

**Bagaimana juri dapat menguji hasilnya?** Ubah tarif per km dan susun ulang rute. Bandingkan biaya tiket ditambah ongkos jarak dengan total pada jadwal.

**Apa peran AI?** Gunakan [tabel pengungkapan](AI_DISCLOSURE.md) dan tunjukkan bagian kode yang benar-benar dikuasai tim.
