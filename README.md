
# Navigasi Tempat Nugas 24 Jam Sekitar ITS

Web interaktif untuk membantu menemukan dan merencanakan rute kunjungan ke beberapa tempat nugas di sekitar Institut Teknologi Sepuluh Nopember (ITS), Surabaya.

## Fitur Utama

### 1. Interactive Map
Peta interaktif yang menampilkan beberapa rekomendasi tempat nugas di sekitar ITS.
- Klik marker untuk memilih lokasi.
- Marker pertama otomatis menjadi titik awal (S).
- Marker selanjutnya menjadi daftar tujuan.
- Hapus tujuan dengan menekan kembali marker yang dipilih.
- Gunakan tombol Reset untuk menghapus seluruh pilihan.

### 2. Route Planning
Tersedia dua metode untuk menentukan urutan perjalanan:
**Sesuai Urutan (Manual)**
Mengikuti urutan tujuan yang telah dipilih pengguna. Setiap perjalanan antarlokasi akan dihitung menggunakan algoritma Dijkstra untuk mendapatkan jalur terpendek.
**Otomatis (Greedy Algorithm)**
Menentukan urutan kunjungan secara otomatis. Pada setiap langkah, sistem akan memilih tujuan yang belum dikunjungi dengan jarak terdekat dari posisi saat ini berdasarkan hasil perhitungan Dijkstra.

### 3. Route Visualization
Hasil perhitungan rute ditampilkan langsung pada peta agar lebih mudah dipahami.

### 4. Route Comparison
Bandingkan hasil dari kedua metode untuk mengetahui perbedaan jarak perjalanan.
Informasi yang ditampilkan meliputi:
- Total jarak perjalanan.
- Urutan lokasi yang dikunjungi.
- Detail setiap ruas perjalanan.
- Jalur yang dilewati dan jaraknya.
- Perbandingan total jarak antara mode Manual dan Otomatis.

### 5. Graph Traversal Visualization
Fitur pembelajaran untuk memahami cara kerja algoritma pencarian pada struktur Graph.
**BFS (Breadth-First Search)**
Menelusuri node secara melebar berdasarkan tingkat kedekatannya dari titik awal.
**DFS (Depth-First Search)**
Menelusuri node sedalam mungkin pada satu cabang sebelum kembali dan melanjutkan ke cabang lainnya.

### 6. Tree Visualization
Menampilkan struktur Tree berdasarkan hasil penelusuran BFS dari titik awal.

---

## Daftar Lokasi

Aplikasi ini menyediakan enam lokasi tempat nugas yang tersebar di beberapa area Surabaya.

| No. | Nama Tempat | Alamat |
|---|---|---|
| 1 | Ciamso Dharmahusada | Jl. Raya Dharmahusada Indah Blok D6 No. 79 |
| 2 | Kaladulu Dharmahusada | Jl. Raya Dharma Husada Indah No. D-16 |
| 3 | Kopi Kenangan Raya Galaxy | Jl. Dr. Ir. H. Soekarno No. 196 |
| 4 | Kogu Space | Jl. Arif Rahman Hakim No. 59 |
| 5 | Fourspace Mulyosari | Jl. Raya Mulyosari No. 181 |
| 6 | CW Coffee and Eatery | Jl. Cempaka No. 1, Surabaya |

---

## Algoritma yang Digunakan

Aplikasi ini mengimplementasikan beberapa algoritma dan struktur data yang berkaitan dengan materi Graph dan Tree.

| Algoritma | Fungsi |
|---|---|
| Dijkstra | Mencari jalur terpendek antar dua lokasi. |
| Greedy Algorithm | Menentukan tujuan berikutnya berdasarkan jarak terdekat yang tersedia. |
| BFS | Menelusuri graph secara melebar berdasarkan level. |
| DFS | Menelusuri graph secara mendalam pada setiap cabang. |
| Tree | Merepresentasikan hasil traversal BFS dalam bentuk struktur pohon. |

---

## 👩‍💻 Contributors

Dikembangkan sebagai project pembelajaran untuk mengeksplorasi penerapan algoritma dan struktur data dalam pengembangan aplikasi web interaktif.

**Made with ☕ in Surabaya.**
