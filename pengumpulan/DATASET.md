# Data untuk JejakNilai — Merencanakan wisata sehari sesuai anggaran

Katalog Indonesia Tourism Destination oleh A_Prabowo bertanggal 21 Juli 2021 memuat 437 destinasi di lima kota dan enam kategori. Variabel utama meliputi nama, kota, harga, rating, koordinat dan durasi. Korelasi Spearman mengukur hubungan peringkat harga dengan rating.

Perencana memilih 25 titik per kota. Semua urutan dua hingga empat kunjungan dari titik awal diuji terhadap anggaran dan batas waktu 08.00–17.00. Biaya mencakup tiket satu orang dan jarak pulang pergi dikali tarif per km. Durasi kosong diisi 60 menit untuk simulasi dan setiap kunjungan mendapat jeda 10 menit.

- [Kaggle · Indonesia Tourism Destination](https://www.kaggle.com/datasets/aprabowo/indonesia-tourism-destination)
- [Destinasi](https://github.com/fiqgant/Jejak_Nilai/blob/main/public/data/destinations.json)
- [Harga dan rating](https://github.com/fiqgant/Jejak_Nilai/blob/main/public/data/value.json)
- [Audit agregat](https://github.com/fiqgant/Jejak_Nilai/blob/main/public/data/audit.json)
- [Matriks jalan](https://github.com/fiqgant/Jejak_Nilai/blob/main/src/routes.json)
- [Optimasi rute](https://github.com/fiqgant/Jejak_Nilai/blob/main/src/planner.js)
- [OSRM](https://project-osrm.org/)
- [OpenStreetMap](https://www.openstreetmap.org/copyright)
- [Natural Earth](https://www.naturalearthdata.com/)
- [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)
- [OpenFreeMap](https://openfreemap.org/)

Harga berasal dari 2021. Estimasi mengabaikan lalu lintas langsung, makan, parkir, tol dan tiket titik awal. Rute terbaik hanya berlaku pada kandidat yang diuji.
