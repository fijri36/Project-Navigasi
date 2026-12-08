# WEB Navigasi Tempat Nugas 24 Jam Sekitar ITS

## Deskripsi
Aplikasi web interaktif berbasis peta untuk merencanakan rute kunjungan ke beberapa tempat nugas 24 jam disekitar ITS, Surabaya. 

### Daftar Lokasi 
1. **Ciamso Dharmahusada** (`ciamso`) — Jl. Raya Dharmahusada Indah Blok D6 No. 79
2. **Kaladulu Dharmahusada** (`kaladulu`) — Jl. Raya Dharma Husada Indah No. D-16
3. **Kopi Kenangan Raya Galaxy** (`kopikenangan`) — Jl. Dr. Ir. H. Soekarno No. 196 (MERR / Raya Galaxy)
4. **Kogu Space Jl. Arif** (`kogu`) — Jl. Arif Rahman Hakim No. 59
5. **Fourspace Mulyosari** (`fourspace`) — Jl. Raya Mulyosari No. 181
6. **CW Coffee and Eatery** (`cwcoffee`) — Jl. Cempaka No. 1, Tegalsari / Genteng

## Fitur Utama
1. **Pemilihan Titik Interaktif di Peta**
   - Klik marker pertama untuk memilih **Titik Awal (`S`)** berwarna hijau.
   - Klik marker berikutnya untuk menambahkan **Daftar Tujuan (`1, 2, ...`)** berwarna oranye.
   - Klik ulang tujuan atau tekan tombol `×` di panel untuk menghapus item, atau tekan **Reset** untuk mengosongkan semua pilihan.
2. **Dua Mode Perhitungan Rute**
   - **Sesuai Urutan:** Mengunjungi seluruh tujuan persis sesuai urutan input pengguna; setiap ruas dihitung jalur terpendeknya dengan Dijkstra.
   - **Otomatis (Greedy Algorithm):** Mengabaikan urutan input dan pada setiap langkah selalu menuju tujuan yang belum dikunjungi dengan jarak jalan terdekat (hasil Dijkstra).
3. **Visualisasi Rute Multi-Ruas & Perbandingan**
   - Setiap ruas digambar dengan warna berbeda di atas bingkai garis putih; ruas yang lebih awal dibuat lebih tebal agar jalan yang dilewati ganda tetap terlihat.
   - Nomor pada marker tujuan otomatis berubah sesuai urutan kunjungan sebenarnya dan peta zoom otomatis ke seluruh rute.
   - Panel hasil menampilkan chip urutan kunjungan, rincian tiap ruas (warna strip, titik yang dilewati, dan jarak), total jarak tempuh, serta kalimat perbandingan jarak antara kedua mode.
4. **Mode Belajar (Graf & Tree)**
   - **Jalankan BFS & Jalankan DFS:** Animasi marker menyala ungu bernomor satu per satu disertai urutan teks di panel.
   - **Tampilkan Pohon:** Membangun struktur Tree dari hasil BFS titik awal dan menampilkannya dalam bentuk pohon berindentasi.
5. **Animasi Kendaraan**
   - Setelah rute dihitung, ikon kendaraan bergerak menyusuri ruas-ruas rute di peta.

## Penjelasan Tiap Algoritma (`js/algoritma.js`)

1. **Rumus Haversine — `hitungJarakMeter(lat1, lng1, lat2, lng2)`**
   - Menghitung jarak permukaan bumi antar dua titik koordinat `(lat, lng)` dalam satuan **meter** dengan memperhitungkan kelengkungan bumi ($R = 6.371.000\text{ m}$).
   - Dipakai oleh `buatGraph()` sehingga bobot panjang jalan tidak perlu ditulis manual.

2. **Representasi Graf (Adjacency List) — `buatGraph(daftarLokasi, daftarJalan)`**
   - Mengubah daftar node dan edge dua arah menjadi objek daftar ketetanggaan, misalnya `{ ciamso: [{ ke: "kaladulu", jarak: 356 }, ...] }`.

3. **Breadth-First Search (BFS) — `bfs(graph, titikAwal)`**
   - Menelusuri graf secara **melebar** (lapis demi lapis) menggunakan struktur antrian **Queue** (`array` + `.shift()`).
   - Digunakan pula oleh `semuaTerhubung()` untuk memastikan semua titik tujuan bisa dijangkau dari titik awal.

4. **Depth-First Search (DFS) — `dfs(graph, titikAwal)`**
   - Menelusuri graf secara **mendalam** hingga ujung cabang menggunakan **rekursi** sebelum mundur (*backtrack*) ke cabang lainnya.

5. **Struktur Pohon (Tree) — `buatPohon(graph, titikAwal)`**
   - Membangun struktur pohon berakar di `titikAwal` dari hasil penelusuran BFS. Setiap node menyimpan `{ id, induk, anak: [...] }`, lalu dirender menjadi pohon berindentasi di panel Mode Belajar.

6. **Algoritma Dijkstra — `dijkstra(graph, asal, tujuan)`**
   - Mencari rute terpendek berbobot non-negatif dari `asal` ke `tujuan` versi sederhana (mencari simpul belum selesai dengan jarak minimum memakai loop biasa tanpa heap, $O(V^2)$).
   - Jalur lengkap disusun mundur melalui catatan `sebelumnya` lalu dibalik urutannya.

7. **Mode Rute Greedy (Nearest Neighbor) — `ruteGreedy(graph, titikAwal, daftarTujuan)`**
   - Pada setiap posisi saat ini, algoritma menghitung jarak lewat jalan (`dijkstra`) ke semua tujuan yang belum dikunjungi, lalu langsung memilih yang paling dekat hingga seluruh tujuan habis.
