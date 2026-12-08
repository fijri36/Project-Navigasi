// ============================================================================
// File ini khusus berisi struktur data dan algoritma graf.
// Tidak boleh ada kode tampilan (DOM / Leaflet) di dalam file ini.
// ============================================================================

// 1. Rumus Haversine untuk menghitung jarak permukaan bumi antara dua titik koordinat (hasil dalam meter)
function hitungJarakMeter(lat1, lng1, lat2, lng2) {
  // Jari-jari rata-rata bumi dalam satuan meter
  const jariJariBumi = 6371000;

  // Mengubah satuan derajat ke radian karena fungsi sin/cos di JavaScript memakai radian
  const derajatKeRadian = Math.PI / 180;
  let selisihLat = (lat2 - lat1) * derajatKeRadian;
  let selisihLng = (lng2 - lng1) * derajatKeRadian;
  let lat1Radian = lat1 * derajatKeRadian;
  let lat2Radian = lat2 * derajatKeRadian;

  // Menghitung nilai 'a' (kuadrat setengah panjang tali busur antar dua titik pada bola bumi)
  let a =
    Math.sin(selisihLat / 2) * Math.sin(selisihLat / 2) +
    Math.cos(lat1Radian) * Math.cos(lat2Radian) *
    Math.sin(selisihLng / 2) * Math.sin(selisihLng / 2);

  // Menghitung sudut pusat 'c' (dalam radian) di antara kedua titik
  let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Mengalikan sudut pusat dengan jari-jari bumi lalu dibulatkan ke meter terdekat
  let jarakMeter = Math.round(jariJariBumi * c);
  return jarakMeter;
}

// 2. Mengubah daftar lokasi & daftar jalan menjadi Adjacency List
// Contoh hasil: { ciamso: [{ ke: "kaladulu", jarak: 356 }, ...], ... }
function buatGraph(daftarLokasi, daftarJalan) {
  let graph = {};
  let indeksLokasi = {};

  // Langkah 1: Siapkan wadah array kosong untuk setiap node dan simpan lookup lokasi berdasarkan id
  for (let i = 0; i < daftarLokasi.length; i++) {
    let lokasi = daftarLokasi[i];
    graph[lokasi.id] = [];
    indeksLokasi[lokasi.id] = lokasi;
  }

  // Langkah 2: Isi setiap sisi jalan sebagai dua arah (undirected graph) beserta jarak Haversine-nya
  for (let i = 0; i < daftarJalan.length; i++) {
    let idAsal = daftarJalan[i][0];
    let idTujuan = daftarJalan[i][1];

    let lokasiAsal = indeksLokasi[idAsal];
    let lokasiTujuan = indeksLokasi[idTujuan];

    if (lokasiAsal && lokasiTujuan) {
      let jarak = hitungJarakMeter(
        lokasiAsal.lat,
        lokasiAsal.lng,
        lokasiTujuan.lat,
        lokasiTujuan.lng
      );

      // Karena jalan dua arah, tambahkan sambungan dari asal -> tujuan dan tujuan -> asal
      graph[idAsal].push({ ke: idTujuan, jarak: jarak });
      graph[idTujuan].push({ ke: idAsal, jarak: jarak });
    }
  }

  return graph;
}

// 3. Breadth-First Search (BFS) memakai Queue (array + shift)
// Mengembalikan array berisi urutan id node yang dikunjungi mulai dari titikAwal
function bfs(graph, titikAwal) {
  // Jika titikAwal tidak terdaftar di graph, kembalikan array kosong agar aman
  if (!graph[titikAwal]) {
    return [];
  }

  let antrian = [titikAwal];
  let sudahDikunjungi = {};
  let urutanKunjungan = [];

  // Tandai titikAwal sudah dikunjungi SEJAK masuk antrian agar tidak pernah dimasukkan dua kali
  sudahDikunjungi[titikAwal] = true;

  // Terus proses selama antrian belum kosong
  while (antrian.length > 0) {
    // Ambil elemen paling depan dari antrian (konsep FIFO: First In First Out)
    let simpulSekarang = antrian.shift();
    urutanKunjungan.push(simpulSekarang);

    let daftarTetangga = graph[simpulSekarang];
    for (let i = 0; i < daftarTetangga.length; i++) {
      let idTetangga = daftarTetangga[i].ke;

      // Masukkan tetangga ke antrian hanya jika belum pernah dikunjungi sebelumnya
      if (!sudahDikunjungi[idTetangga]) {
        sudahDikunjungi[idTetangga] = true;
        antrian.push(idTetangga);
      }
    }
  }

  return urutanKunjungan;
}

// 4. Depth-First Search (DFS) memakai Rekursi
// Mengembalikan array berisi urutan id node yang dikunjungi secara mendalam mulai dari titikAwal
function dfs(graph, titikAwal) {
  if (!graph[titikAwal]) {
    return [];
  }

  let sudahDikunjungi = {};
  let urutanKunjungan = [];

  // Fungsi rekursif di dalam dfs agar pemanggil luar tetap cukup memanggil dfs(graph, titikAwal)
  function telusuri(simpulSekarang) {
    // Tandai dan catat simpul saat ini sebelum masuk ke cabang tetangganya
    sudahDikunjungi[simpulSekarang] = true;
    urutanKunjungan.push(simpulSekarang);

    let daftarTetangga = graph[simpulSekarang];
    for (let i = 0; i < daftarTetangga.length; i++) {
      let idTetangga = daftarTetangga[i].ke;

      // Jika tetangga belum dikunjungi, langsung selami cabang tersebut secara rekursif
      if (!sudahDikunjungi[idTetangga]) {
        telusuri(idTetangga);
      }
    }
  }

  telusuri(titikAwal);
  return urutanKunjungan;
}

// 5. Mengecek apakah semua titik tujuan bisa dicapai dari titikAwal menggunakan hasil BFS
function semuaTerhubung(graph, titikAwal, daftarTujuan) {
  // Dapatkan semua node yang terjangkau dari titikAwal lewat BFS
  let nodeTerjangkau = bfs(graph, titikAwal);

  // Periksa satu per satu apakah setiap tujuan ada di dalam daftar nodeTerjangkau
  for (let i = 0; i < daftarTujuan.length; i++) {
    let idTujuan = daftarTujuan[i];
    let ditemukan = false;

    for (let j = 0; j < nodeTerjangkau.length; j++) {
      if (nodeTerjangkau[j] === idTujuan) {
        ditemukan = true;
        break;
      }
    }

    // Begitu ada satu tujuan yang tidak bisa dicapai, langsung kembalikan false
    if (!ditemukan) {
      return false;
    }
  }

  return true;
}

// 6. Algoritma Dijkstra versi sederhana (tanpa heap/priority queue, cari minimum pakai loop biasa)
// Mengembalikan objek { jarak, jalur } untuk rute terpendek dari asal ke tujuan
function dijkstra(graph, asal, tujuan) {
  // Validasi awal agar tidak error jika id lokasi tidak ada di dalam graph
  if (!graph[asal] || !graph[tujuan]) {
    return { jarak: Infinity, jalur: [] };
  }

  // Kumpulkan seluruh id node yang ada di graph agar mudah diloop seperti array biasa
  let daftarSimpul = [];
  for (let id in graph) {
    daftarSimpul.push(id);
  }

  let jarakTerpendek = {};
  let sebelumnya = {};
  let sudahSelesai = {};

  // Langkah 1: Inisialisasi semua jarak dengan Infinity (dianggap belum terjangkau),
  // sedangkan titik asal berjarak 0 karena kita mulai dari sana
  for (let i = 0; i < daftarSimpul.length; i++) {
    let id = daftarSimpul[i];
    jarakTerpendek[id] = Infinity;
    sebelumnya[id] = null;
  }
  jarakTerpendek[asal] = 0;

  // Langkah 2: Ulangi sebanyak jumlah simpul untuk memfinalkan jarak terpendek satu per satu
  for (let langkah = 0; langkah < daftarSimpul.length; langkah++) {
    // Cari simpul yang BELUM selesai dan punya jarakTerpendek paling kecil saat ini
    let simpulMinimum = null;
    let jarakMinimum = Infinity;

    for (let i = 0; i < daftarSimpul.length; i++) {
      let id = daftarSimpul[i];
      if (!sudahSelesai[id] && jarakTerpendek[id] < jarakMinimum) {
        jarakMinimum = jarakTerpendek[id];
        simpulMinimum = id;
      }
    }

    // Jika tidak ada simpul yang bisa dijangkau lagi, hentikan pencarian
    if (simpulMinimum === null) {
      break;
    }

    // Jika simpul tujuan terpilih sebagai minimum, jarak terpendeknya sudah pasti final
    if (simpulMinimum === tujuan) {
      break;
    }

    // Tandai simpulMinimum sudah selesai agar tidak dipilih lagi di langkah berikutnya
    sudahSelesai[simpulMinimum] = true;

    // Langkah 3 (Relaksasi): Cek semua tetangga dari simpulMinimum.
    // Jika melewati simpulMinimum menghasilkan jarak lebih pendek, perbarui catatannya.
    let daftarTetangga = graph[simpulMinimum];
    for (let i = 0; i < daftarTetangga.length; i++) {
      let tetangga = daftarTetangga[i];
      let idTetangga = tetangga.ke;

      if (!sudahSelesai[idTetangga]) {
        let jarakLewatSini = jarakTerpendek[simpulMinimum] + tetangga.jarak;
        if (jarakLewatSini < jarakTerpendek[idTetangga]) {
          jarakTerpendek[idTetangga] = jarakLewatSini;
          sebelumnya[idTetangga] = simpulMinimum;
        }
      }
    }
  }

  // Jika jarak ke tujuan masih Infinity, berarti tidak ada jalan yang menghubungkan keduanya
  if (jarakTerpendek[tujuan] === Infinity) {
    return { jarak: Infinity, jalur: [] };
  }

  // Langkah 4: Susun jalur secara mundur dari tujuan ke asal lewat catatan "sebelumnya"
  let jalurTerbalik = [];
  let simpulLacak = tujuan;
  while (simpulLacak !== null) {
    jalurTerbalik.push(simpulLacak);
    simpulLacak = sebelumnya[simpulLacak];
  }

  // Balik urutan array agar menjadi urutan maju dari asal ke tujuan
  let jalur = [];
  for (let i = jalurTerbalik.length - 1; i >= 0; i--) {
    jalur.push(jalurTerbalik[i]);
  }

  return {
    jarak: jarakTerpendek[tujuan],
    jalur: jalur
  };
}

// 8. Mode Wajib 1: Menghitung rute mengunjungi tujuan PERSIS sesuai urutan input pengguna.
// Setiap ruas antara posisi sekarang ke tujuan berikutnya dicari jalur terpendeknya lewat Dijkstra.
// Mengembalikan format seragam: { urutan: [...], ruas: [{ dari, ke, jarak, jalur }, ...], total }
function ruteSesuaiUrutan(graph, titikAwal, daftarTujuan) {
  // Validasi awal: titik awal harus ada dan minimal ada satu tujuan
  if (!titikAwal || !daftarTujuan || daftarTujuan.length === 0) {
    return null;
  }

  // Pastikan seluruh tujuan memang bisa dicapai dari titikAwal
  if (!semuaTerhubung(graph, titikAwal, daftarTujuan)) {
    return null;
  }

  let urutan = [titikAwal];
  let ruas = [];
  let total = 0;
  let posisiSekarang = titikAwal;

  // Kunjungi satu per satu sesuai urutan yang dimasukkan pengguna
  for (let i = 0; i < daftarTujuan.length; i++) {
    let tujuanBerikutnya = daftarTujuan[i];
    let hasil = dijkstra(graph, posisiSekarang, tujuanBerikutnya);

    // Jika ada satu ruas yang buntu, hentikan dan kembalikan null
    if (hasil.jarak === Infinity) {
      return null;
    }

    urutan.push(tujuanBerikutnya);
    ruas.push({
      dari: posisiSekarang,
      ke: tujuanBerikutnya,
      jarak: hasil.jarak,
      jalur: hasil.jalur
    });

    total = total + hasil.jarak;
    // Setelah sampai di tujuanBerikutnya, titik itu menjadi posisi awal untuk ruas selanjutnya
    posisiSekarang = tujuanBerikutnya;
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}

// 9. Mode Wajib 2: Algoritma Greedy (Nearest Neighbor) berdasarkan jarak lewat jalan (Dijkstra).
// Urutan input diabaikan. Dari posisi sekarang, selalu pilih tujuan BELUM dikunjungi yang paling dekat,
// lalu ulangi terus hingga semua tujuan habis dikunjungi.
function ruteGreedy(graph, titikAwal, daftarTujuan) {
  if (!titikAwal || !daftarTujuan || daftarTujuan.length === 0) {
    return null;
  }

  if (!semuaTerhubung(graph, titikAwal, daftarTujuan)) {
    return null;
  }

  // Salin daftarTujuan ke array baru agar array asli milik pengguna tidak ikut berubah saat dihapus
  let belumDikunjungi = [];
  for (let i = 0; i < daftarTujuan.length; i++) {
    belumDikunjungi.push(daftarTujuan[i]);
  }

  let urutan = [titikAwal];
  let ruas = [];
  let total = 0;
  let posisiSekarang = titikAwal;

  // Ulangi selama masih ada tujuan yang belum dikunjungi
  while (belumDikunjungi.length > 0) {
    let indeksTerdekat = -1;
    let hasilTerdekat = null;
    let jarakTerdekat = Infinity;

    // Cek jarak lewat jalan (hasil Dijkstra) ke setiap kandidat tujuan yang tersisa
    for (let i = 0; i < belumDikunjungi.length; i++) {
      let kandidat = belumDikunjungi[i];
      let hasilDijkstra = dijkstra(graph, posisiSekarang, kandidat);

      if (hasilDijkstra.jarak < jarakTerdekat) {
        jarakTerdekat = hasilDijkstra.jarak;
        indeksTerdekat = i;
        hasilTerdekat = hasilDijkstra;
      }
    }

    if (indeksTerdekat === -1 || hasilTerdekat === null) {
      return null;
    }

    // Ambil tujuan yang paling dekat, catat ke hasil, lalu hapus dari daftar belumDikunjungi
    let tujuanTerpilih = belumDikunjungi[indeksTerdekat];
    belumDikunjungi.splice(indeksTerdekat, 1);

    urutan.push(tujuanTerpilih);
    ruas.push({
      dari: posisiSekarang,
      ke: tujuanTerpilih,
      jarak: hasilTerdekat.jarak,
      jalur: hasilTerdekat.jalur
    });

    total = total + hasilTerdekat.jarak;
    // Posisi sekarang berpindah ke tujuan yang baru saja dipilih
    posisiSekarang = tujuanTerpilih;
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}

// 7. Membangun struktur Tree (Pohon) dari hasil penelusuran BFS mulai dari titikAwal.
// Setiap simpul pohon berbentuk objek { id, induk, anak: [...] }.
// Fungsi ini mengembalikan simpul akar (root) dari pohon tersebut.
function buatPohon(graph, titikAwal) {
  if (!graph[titikAwal]) {
    return null;
  }

  // Simpan setiap objek node pohon berdasarkan id agar mudah diakses saat menambahkan anak
  let simpulPohon = {};
  simpulPohon[titikAwal] = {
    id: titikAwal,
    induk: null,
    anak: []
  };

  let antrian = [titikAwal];
  let sudahDikunjungi = {};
  sudahDikunjungi[titikAwal] = true;

  // Bangun pohon lapis demi lapis mengikuti urutan BFS
  while (antrian.length > 0) {
    let idSekarang = antrian.shift();
    let daftarTetangga = graph[idSekarang];

    for (let i = 0; i < daftarTetangga.length; i++) {
      let idTetangga = daftarTetangga[i].ke;

      // Tetangga yang baru pertama kali dikunjungi menjadi anak dari idSekarang
      if (!sudahDikunjungi[idTetangga]) {
        sudahDikunjungi[idTetangga] = true;

        let simpulAnak = {
          id: idTetangga,
          induk: idSekarang,
          anak: []
        };

        simpulPohon[idTetangga] = simpulAnak;
        simpulPohon[idSekarang].anak.push(simpulAnak);
        antrian.push(idTetangga);
      }
    }
  }

  return simpulPohon[titikAwal];
}
