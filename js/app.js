// Variabel global untuk peta, graf jalan, kumpulan marker, layer rute, dan pilihan pengguna
let peta;
let grafJalan;
let objekMarker = {};
let layerRute;
let titikAwal = null;
let daftarTujuan = [];
let urutanKunjunganAktif = null;
let urutanBelajar = {};
let timerAnimasiBelajar = null;
let markerKendaraan = null;
let timerKendaraan = null;

// Palet warna berbeda untuk membedakan setiap ruas rute pada peta dan panel hasil
const WARNA_RUAS = [
  "#4A3525",
  "#2E7D32",
  "#D97706",
  "#0D9488",
  "#9F1239",
  "#6D28D9"
];

// Fungsi untuk mencari satu objek lokasi di DATA_LOKASI berdasarkan id-nya.
// Menggunakan loop for biasa agar mudah dibaca seperti di C++ atau Python.
function cariLokasiBerdasarkanId(idDicari) {
  for (let i = 0; i < DATA_LOKASI.length; i++) {
    if (DATA_LOKASI[i].id === idDicari) {
      return DATA_LOKASI[i];
    }
  }
  return null;
}

// Mencari posisi indeks suatu id di dalam daftar array (-1 jika tidak ditemukan)
function cariIndeksDiArray(daftar, idLokasi) {
  for (let i = 0; i < daftar.length; i++) {
    if (daftar[i] === idLokasi) {
      return i;
    }
  }
  return -1;
}

// Memformat jarak meter agar enak dibaca (misalnya 356 m atau 2.15 km (2150 m))
function formatJarak(meter) {
  if (meter >= 1000) {
    let kilometer = (meter / 1000).toFixed(2);
    return kilometer + " km (" + meter + " m)";
  }
  return meter + " m";
}

// Fungsi untuk membuat peta Leaflet dengan pusat awal di area Surabaya
function buatPeta() {
  // Koordinat tengah perkiraan antara Surabaya Pusat dan Surabaya Timur
  peta = L.map("peta").setView([-7.2700, 112.7730], 13);

  // Memasang layer peta gratis dari OpenStreetMap
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(peta);

  // Layer khusus untuk menampung garis rute agar mudah dibersihkan sebelum hitung ulang
  layerRute = L.layerGroup().addTo(peta);
}

// Fungsi untuk menggambar semua garis jalan dari DATA_JALAN sebagai garis abu-abu putus-putus
function gambarSemuaJalan() {
  for (let i = 0; i < DATA_JALAN.length; i++) {
    let pasangan = DATA_JALAN[i];
    let lokasiA = cariLokasiBerdasarkanId(pasangan[0]);
    let lokasiB = cariLokasiBerdasarkanId(pasangan[1]);

    // Pastikan kedua lokasi ditemukan sebelum menggambar garis agar tidak error
    if (lokasiA !== null && lokasiB !== null) {
      let koordinatGaris = [
        [lokasiA.lat, lokasiA.lng],
        [lokasiB.lat, lokasiB.lng]
      ];

      L.polyline(koordinatGaris, {
        color: "#8D867E",
        weight: 3,
        opacity: 0.75,
        dashArray: "6, 8"
      }).addTo(peta);
    }
  }
}

// Membuat ikon marker sesuai status lokasi saat ini (Mode Belajar ungu, titik awal S, tujuan bernomor, atau biasa)
function buatIkonMarker(idLokasi) {
  // Jika animasi Mode Belajar sedang menyalakan lokasi ini, tampilkan warna ungu bernomor
  if (urutanBelajar[idLokasi]) {
    return L.divIcon({
      className: "",
      html: '<div class="marker-belajar">' + urutanBelajar[idLokasi] + "</div>",
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  }

  if (idLokasi === titikAwal) {
    return L.divIcon({
      className: "",
      html: '<div class="marker-awal">S</div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  }

  // Jika rute sudah dihitung, pakai nomor urutan kunjungan sebenarnya; jika belum, pakai urutan pilihan
  let daftarNomor = urutanKunjunganAktif !== null ? urutanKunjunganAktif : daftarTujuan;
  let indeksTujuan = cariIndeksDiArray(daftarNomor, idLokasi);

  if (indeksTujuan !== -1) {
    let nomor = indeksTujuan + 1;
    return L.divIcon({
      className: "",
      html: '<div class="marker-tujuan">' + nomor + "</div>",
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });
  }

  return L.divIcon({
    className: "",
    html: '<div class="marker-biasa"></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
}

// Memperbarui tampilan seluruh marker di peta setiap kali pilihan berubah
function perbaruiSemuaMarker() {
  for (let i = 0; i < DATA_LOKASI.length; i++) {
    let idLokasi = DATA_LOKASI[i].id;
    let penanda = objekMarker[idLokasi];
    if (penanda) {
      penanda.setIcon(buatIkonMarker(idLokasi));
    }
  }
}

// Mengatur tombol Mode Belajar mana yang sedang aktif agar pengguna tahu mode yang berjalan
function tandaiTombolBelajarAktif(idTombolAktif) {
  let daftarId = ["tombol-bfs", "tombol-dfs", "tombol-pohon"];
  for (let i = 0; i < daftarId.length; i++) {
    let tombol = document.getElementById(daftarId[i]);
    if (tombol) {
      if (daftarId[i] === idTombolAktif) {
        tombol.className = "tombol-belajar aktif";
      } else {
        tombol.className = "tombol-belajar";
      }
    }
  }
}

// Menghentikan animasi Mode Belajar yang sedang berjalan dan membersihkan marker ungu
function hentikanModeBelajar() {
  if (timerAnimasiBelajar !== null) {
    clearInterval(timerAnimasiBelajar);
    timerAnimasiBelajar = null;
  }
  urutanBelajar = {};
  tandaiTombolBelajarAktif(null);
  let wadahBelajar = document.getElementById("wadah-output-belajar");
  if (wadahBelajar) {
    wadahBelajar.hidden = true;
  }
}

// Menghentikan animasi kendaraan dan menghapus ikon kendaraan dari peta
function hentikanAnimasiKendaraan() {
  if (timerKendaraan !== null) {
    clearInterval(timerKendaraan);
    timerKendaraan = null;
  }
  if (markerKendaraan !== null) {
    peta.removeLayer(markerKendaraan);
    markerKendaraan = null;
  }
}

// Menghapus garis rute di peta dan menyembunyikan kartu hasil saat pilihan berubah
function bersihkanHasilRute() {
  hentikanModeBelajar();
  hentikanAnimasiKendaraan();
  urutanKunjunganAktif = null;
  layerRute.clearLayers();
  document.getElementById("kartu-hasil").hidden = true;
  document.getElementById("pesan-peringatan").hidden = true;
}

// Menampilkan pesan peringatan singkat di panel tanpa popup alert yang mengganggu
function tampilkanPeringatan(teks) {
  let elemenPesan = document.getElementById("pesan-peringatan");
  elemenPesan.textContent = teks;
  elemenPesan.hidden = false;
}

// Fungsi yang dijalankan saat pengguna mengklik salah satu marker di peta
function tanganiKlikMarker(idLokasi) {
  bersihkanHasilRute();

  if (titikAwal === null) {
    // Jika lokasi ini kebetulan sudah ada di daftarTujuan, keluarkan dulu agar tidak ganda
    let indeksLama = cariIndeksDiArray(daftarTujuan, idLokasi);
    if (indeksLama !== -1) {
      daftarTujuan.splice(indeksLama, 1);
    }
    titikAwal = idLokasi;
  } else if (titikAwal === idLokasi) {
    // Klik titik awal lagi akan membatalkan titik awal
    titikAwal = null;
  } else {
    let indeks = cariIndeksDiArray(daftarTujuan, idLokasi);
    if (indeks !== -1) {
      // Klik tujuan yang sudah terpilih akan membatalkan tujuan tersebut
      daftarTujuan.splice(indeks, 1);
    } else {
      // Klik titik baru akan menambahkannya ke urutan daftar tujuan
      daftarTujuan.push(idLokasi);
    }
  }

  perbaruiSemuaMarker();
  perbaruiPanelPilihan();
}

// Fungsi untuk menggambar marker lingkaran di setiap titik lokasi dan memasang event klik
function gambarSemuaMarker() {
  for (let i = 0; i < DATA_LOKASI.length; i++) {
    let lokasi = DATA_LOKASI[i];

    let penanda = L.marker([lokasi.lat, lokasi.lng], {
      icon: buatIkonMarker(lokasi.id)
    }).addTo(peta);

    // Menampilkan nama lokasi saat kursor diarahkan ke marker (hover)
    penanda.bindTooltip(lokasi.nama, {
      direction: "top",
      offset: [0, -10]
    });

    // Pasang aksi klik untuk memilih titik awal atau tujuan
    penanda.on("click", function () {
      tanganiKlikMarker(lokasi.id);
    });

    // Simpan referensi marker supaya ikonnya bisa diubah nanti tanpa menggambar ulang dari nol
    objekMarker[lokasi.id] = penanda;
  }
}

// Menghapus titik awal lewat tombol silang di panel
function hapusTitikAwal() {
  bersihkanHasilRute();
  titikAwal = null;
  perbaruiSemuaMarker();
  perbaruiPanelPilihan();
}

// Menghapus satu tujuan berdasarkan posisinya di daftarTujuan
function hapusTujuan(indeks) {
  bersihkanHasilRute();
  daftarTujuan.splice(indeks, 1);
  perbaruiSemuaMarker();
  perbaruiPanelPilihan();
}

// Mengosongkan semua pilihan titik awal, tujuan, dan rute di peta
function resetPilihan() {
  bersihkanHasilRute();
  titikAwal = null;
  daftarTujuan = [];
  perbaruiSemuaMarker();
  perbaruiPanelPilihan();
  sesuaikanZoomPeta();
}

// Memperbarui isi kartu "1. Pilih titik di peta" di panel sebelah kiri
function perbaruiPanelPilihan() {
  let wadahAwal = document.getElementById("info-titik-awal");
  wadahAwal.innerHTML = "";

  if (titikAwal === null) {
    wadahAwal.className = "kotak-awal-kosong";
    wadahAwal.textContent = "Belum dipilih (klik titik di peta)";
  } else {
    let lokasiAwal = cariLokasiBerdasarkanId(titikAwal);
    wadahAwal.className = "item-pilihan";

    let info = document.createElement("div");
    info.className = "info-item-pilihan";

    let lencana = document.createElement("span");
    lencana.className = "lencana-awal";
    lencana.textContent = "S";

    let nama = document.createElement("span");
    nama.className = "nama-item-pilihan";
    nama.textContent = lokasiAwal.nama;

    info.appendChild(lencana);
    info.appendChild(nama);

    let tombolHapus = document.createElement("button");
    tombolHapus.type = "button";
    tombolHapus.className = "tombol-hapus";
    tombolHapus.textContent = "×";
    tombolHapus.title = "Hapus titik awal";
    tombolHapus.onclick = hapusTitikAwal;

    wadahAwal.appendChild(info);
    wadahAwal.appendChild(tombolHapus);
  }

  let wadahTujuan = document.getElementById("daftar-tujuan-panel");
  wadahTujuan.innerHTML = "";

  if (daftarTujuan.length === 0) {
    let itemKosong = document.createElement("li");
    itemKosong.className = "teks-kosong";
    itemKosong.textContent = "Belum ada tujuan dipilih";
    wadahTujuan.appendChild(itemKosong);
  } else {
    for (let i = 0; i < daftarTujuan.length; i++) {
      let lokasi = cariLokasiBerdasarkanId(daftarTujuan[i]);
      let item = document.createElement("li");
      item.className = "item-pilihan";

      let info = document.createElement("div");
      info.className = "info-item-pilihan";

      let lencana = document.createElement("span");
      lencana.className = "lencana-tujuan";
      lencana.textContent = String(i + 1);

      let nama = document.createElement("span");
      nama.className = "nama-item-pilihan";
      nama.textContent = lokasi.nama;

      info.appendChild(lencana);
      info.appendChild(nama);

      let tombolHapus = document.createElement("button");
      tombolHapus.type = "button";
      tombolHapus.className = "tombol-hapus";
      tombolHapus.textContent = "×";
      tombolHapus.title = "Hapus tujuan";
      tombolHapus.onclick = function () {
        hapusTujuan(i);
      };

      item.appendChild(info);
      item.appendChild(tombolHapus);
      wadahTujuan.appendChild(item);
    }
  }
}

// Menggambar semua ruas rute di peta: garis putih lebih tebal di bawah dahulu, lalu garis berwarna di atas.
// Ruas yang lebih awal dibuat lebih tebal supaya jika dua ruas melewati jalan yang sama, keduanya tetap terlihat.
function gambarRuteDiPeta(hasilRute) {
  layerRute.clearLayers();

  let jumlahRuas = hasilRute.ruas.length;
  let semuaKoordinat = [];

  // Kumpulkan koordinat tiap ruas dan hitung ketebalan garis (ruas awal lebih tebal)
  let daftarDataGaris = [];
  for (let i = 0; i < jumlahRuas; i++) {
    let ruas = hasilRute.ruas[i];
    let koordinatRuas = [];

    for (let j = 0; j < ruas.jalur.length; j++) {
      let lokasi = cariLokasiBerdasarkanId(ruas.jalur[j]);
      if (lokasi !== null) {
        let titik = [lokasi.lat, lokasi.lng];
        koordinatRuas.push(titik);
        semuaKoordinat.push(titik);
      }
    }

    let ketebalan = 4 + (jumlahRuas - 1 - i) * 2;
    if (ketebalan > 12) {
      ketebalan = 12;
    }

    daftarDataGaris.push({
      koordinat: koordinatRuas,
      warna: WARNA_RUAS[i % WARNA_RUAS.length],
      ketebalan: ketebalan
    });
  }

  // Tahap 1: Gambar semua garis putih pembingkai terlebih dahulu agar berada di lapisan bawah
  for (let i = 0; i < daftarDataGaris.length; i++) {
    L.polyline(daftarDataGaris[i].koordinat, {
      color: "#FFFFFF",
      weight: daftarDataGaris[i].ketebalan + 4,
      opacity: 0.95
    }).addTo(layerRute);
  }

  // Tahap 2: Gambar semua garis berwarna di atas garis putih
  for (let i = 0; i < daftarDataGaris.length; i++) {
    L.polyline(daftarDataGaris[i].koordinat, {
      color: daftarDataGaris[i].warna,
      weight: daftarDataGaris[i].ketebalan,
      opacity: 0.92
    }).addTo(layerRute);
  }

  // Zoom otomatis agar seluruh jalur rute terlihat jelas di peta
  if (semuaKoordinat.length > 0) {
    peta.fitBounds(semuaKoordinat, { padding: [55, 55] });
  }
}

// Mengisi Kartu "3. Hasil rute" dengan chip urutan kunjungan, rincian tiap ruas, dan total jarak
function tampilkanHasilRuteDiPanel(hasilRute, teksPerbandingan) {
  let wadahChip = document.getElementById("hasil-urutan-chip");
  wadahChip.innerHTML = "";

  for (let i = 0; i < hasilRute.urutan.length; i++) {
    let lokasi = cariLokasiBerdasarkanId(hasilRute.urutan[i]);

    let chip = document.createElement("span");
    chip.className = "chip-rute";

    let lencana = document.createElement("span");
    if (i === 0) {
      lencana.className = "lencana-awal";
      lencana.textContent = "S";
    } else {
      lencana.className = "lencana-tujuan";
      lencana.textContent = String(i);
    }

    let nama = document.createElement("span");
    nama.textContent = lokasi.nama;

    chip.appendChild(lencana);
    chip.appendChild(nama);
    wadahChip.appendChild(chip);

    if (i < hasilRute.urutan.length - 1) {
      let panah = document.createElement("span");
      panah.className = "panah-chip";
      panah.textContent = "→";
      wadahChip.appendChild(panah);
    }
  }

  let wadahRuas = document.getElementById("hasil-daftar-ruas");
  wadahRuas.innerHTML = "";

  for (let i = 0; i < hasilRute.ruas.length; i++) {
    let ruas = hasilRute.ruas[i];
    let lokasiDari = cariLokasiBerdasarkanId(ruas.dari);
    let lokasiKe = cariLokasiBerdasarkanId(ruas.ke);
    let warna = WARNA_RUAS[i % WARNA_RUAS.length];

    // Ubah array id jalur menjadi teks nama tempat yang dilewati
    let daftarNamaJalur = [];
    for (let j = 0; j < ruas.jalur.length; j++) {
      let titikJalur = cariLokasiBerdasarkanId(ruas.jalur[j]);
      if (titikJalur !== null) {
        daftarNamaJalur.push(titikJalur.nama);
      }
    }

    let item = document.createElement("li");
    item.className = "item-ruas";

    let strip = document.createElement("div");
    strip.className = "strip-warna-ruas";
    strip.style.backgroundColor = warna;

    let isi = document.createElement("div");
    isi.className = "isi-ruas";

    let barisAtas = document.createElement("div");
    barisAtas.className = "baris-atas-ruas";

    let judul = document.createElement("span");
    judul.className = "judul-ruas";
    judul.textContent = lokasiDari.nama + " → " + lokasiKe.nama;

    let jarak = document.createElement("span");
    jarak.className = "jarak-ruas";
    jarak.textContent = formatJarak(ruas.jarak);

    barisAtas.appendChild(judul);
    barisAtas.appendChild(jarak);

    let teksJalur = document.createElement("div");
    teksJalur.className = "jalur-ruas";
    teksJalur.textContent = "Jalur: " + daftarNamaJalur.join(" → ");

    isi.appendChild(barisAtas);
    isi.appendChild(teksJalur);

    item.appendChild(strip);
    item.appendChild(isi);
    wadahRuas.appendChild(item);
  }

  document.getElementById("hasil-total-jarak").textContent = formatJarak(hasilRute.total);
  document.getElementById("hasil-perbandingan").textContent = teksPerbandingan;
  document.getElementById("kartu-hasil").hidden = false;
}

// Membaca mode rute yang sedang dipilih pengguna ("urutan" atau "greedy")
function ambilModeTerpilih() {
  let radioGreedy = document.getElementById("mode-greedy");
  if (radioGreedy.checked) {
    return "greedy";
  }
  return "urutan";
}

// Memperbarui border aktif pada kartu radio mode rute
function perbaruiTampilanRadio() {
  let mode = ambilModeTerpilih();
  let labelUrutan = document.getElementById("label-mode-urutan");
  let labelGreedy = document.getElementById("label-mode-greedy");

  if (mode === "greedy") {
    labelUrutan.className = "kartu-radio";
    labelGreedy.className = "kartu-radio aktif";
  } else {
    labelUrutan.className = "kartu-radio aktif";
    labelGreedy.className = "kartu-radio";
  }
}

// Menyusun satu kalimat perbandingan total jarak antara mode yang dipakai dan mode pembandingnya
function buatKalimatPerbandingan(modeDipakai, hasilUtama, hasilPembanding) {
  let selisih = hasilPembanding.total - hasilUtama.total;

  if (modeDipakai === "urutan") {
    if (selisih < 0) {
      return (
        "Jika memakai mode Otomatis (Greedy), total jaraknya " +
        formatJarak(hasilPembanding.total) +
        " (lebih hemat " + formatJarak(Math.abs(selisih)) + ")."
      );
    } else if (selisih > 0) {
      return (
        "Mode Sesuai Urutan kali ini lebih hemat " +
        formatJarak(selisih) +
        " dibanding Otomatis (Greedy) yang berjarak " +
        formatJarak(hasilPembanding.total) + "."
      );
    }
    return (
      "Total jarak sama persis dengan mode Otomatis (Greedy), yaitu " +
      formatJarak(hasilPembanding.total) + "."
    );
  }

  // Jika mode yang dipakai adalah "greedy"
  if (selisih > 0) {
    return (
      "Lebih hemat " +
      formatJarak(selisih) +
      " dibanding mode Sesuai Urutan (" +
      formatJarak(hasilPembanding.total) + ")."
    );
  } else if (selisih < 0) {
    return (
      "Mode Greedy ini " +
      formatJarak(Math.abs(selisih)) +
      " lebih jauh dibanding Sesuai Urutan (" +
      formatJarak(hasilPembanding.total) +
      ") karena Greedy hanya memilih tujuan terdekat di tiap langkah."
    );
  }
  return (
    "Total jarak sama persis dengan mode Sesuai Urutan (" +
    formatJarak(hasilPembanding.total) + ")."
  );
}

// Memvalidasi pilihan pengguna lalu menghitung dan menampilkan rute sesuai mode aktif
function hitungDanTampilkanRute() {
  hentikanModeBelajar();
  document.getElementById("pesan-peringatan").hidden = true;

  if (titikAwal === null) {
    tampilkanPeringatan("Pilih titik awal (S) di peta terlebih dahulu.");
    return;
  }

  if (daftarTujuan.length === 0) {
    tampilkanPeringatan("Pilih minimal satu titik tujuan di peta.");
    return;
  }

  if (!semuaTerhubung(grafJalan, titikAwal, daftarTujuan)) {
    tampilkanPeringatan("Sebagian tujuan tidak terhubung dengan titik awal.");
    return;
  }

  let mode = ambilModeTerpilih();
  let hasilUtama;
  let hasilPembanding;

  if (mode === "greedy") {
    hasilUtama = ruteGreedy(grafJalan, titikAwal, daftarTujuan);
    hasilPembanding = ruteSesuaiUrutan(grafJalan, titikAwal, daftarTujuan);
  } else {
    hasilUtama = ruteSesuaiUrutan(grafJalan, titikAwal, daftarTujuan);
    hasilPembanding = ruteGreedy(grafJalan, titikAwal, daftarTujuan);
  }

  if (hasilUtama === null || hasilPembanding === null) {
    tampilkanPeringatan("Rute tidak dapat dihitung.");
    return;
  }

  // Simpan urutan kunjungan tujuan sebenarnya agar angka pada marker oranye ikut menyesuaikan
  let urutanTujuanSaja = [];
  for (let i = 1; i < hasilUtama.urutan.length; i++) {
    urutanTujuanSaja.push(hasilUtama.urutan[i]);
  }
  urutanKunjunganAktif = urutanTujuanSaja;

  let teksPerbandingan = buatKalimatPerbandingan(mode, hasilUtama, hasilPembanding);

  perbaruiSemuaMarker();
  gambarRuteDiPeta(hasilUtama);
  tampilkanHasilRuteDiPanel(hasilUtama, teksPerbandingan);
  jalankanAnimasiKendaraan(hasilUtama);

  // Di layar HP, gulirkan otomatis ke kartu hasil agar pengguna langsung melihat rincian rute
  if (window.innerWidth <= 768) {
    document.getElementById("kartu-hasil").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

// Menggerakkan ikon kendaraan kecil di sepanjang ruas-ruas rute setelah rute dihitung
function jalankanAnimasiKendaraan(hasilRute) {
  hentikanAnimasiKendaraan();

  // Gabungkan semua titik koordinat yang dilewati dari ruas pertama sampai terakhir tanpa duplikasi
  let daftarTitikKoordinat = [];
  for (let i = 0; i < hasilRute.ruas.length; i++) {
    let jalurRuas = hasilRute.ruas[i].jalur;
    let indeksMulai = i === 0 ? 0 : 1;

    for (let j = indeksMulai; j < jalurRuas.length; j++) {
      let lokasi = cariLokasiBerdasarkanId(jalurRuas[j]);
      if (lokasi !== null) {
        daftarTitikKoordinat.push([lokasi.lat, lokasi.lng]);
      }
    }
  }

  if (daftarTitikKoordinat.length < 2) {
    return;
  }

  let ikonKendaraan = L.divIcon({
    className: "",
    html: '<div class="marker-kendaraan">🛵</div>',
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  // interactive: false agar ikon kendaraan tidak menghalangi klik marker di bawahnya
  markerKendaraan = L.marker(daftarTitikKoordinat[0], {
    icon: ikonKendaraan,
    zIndexOffset: 1000,
    interactive: false
  }).addTo(peta);

  let indeksSegmen = 0;
  let langkahSaatIni = 0;
  const jumlahLangkahPerSegmen = 25;

  timerKendaraan = setInterval(function () {
    if (indeksSegmen >= daftarTitikKoordinat.length - 1) {
      clearInterval(timerKendaraan);
      timerKendaraan = null;
      return;
    }

    let titikA = daftarTitikKoordinat[indeksSegmen];
    let titikB = daftarTitikKoordinat[indeksSegmen + 1];
    let rasio = langkahSaatIni / jumlahLangkahPerSegmen;

    // Interpolasi linear: menghitung posisi koordinat di antara titikA dan titikB
    let latSekarang = titikA[0] + (titikB[0] - titikA[0]) * rasio;
    let lngSekarang = titikA[1] + (titikB[1] - titikA[1]) * rasio;

    markerKendaraan.setLatLng([latSekarang, lngSekarang]);

    langkahSaatIni = langkahSaatIni + 1;
    if (langkahSaatIni > jumlahLangkahPerSegmen) {
      langkahSaatIni = 0;
      indeksSegmen = indeksSegmen + 1;
    }
  }, 40);
}

// Fungsi untuk menyesuaikan zoom peta agar semua lokasi langsung terlihat di layar
function sesuaikanZoomPeta() {
  let daftarKoordinat = [];

  for (let i = 0; i < DATA_LOKASI.length; i++) {
    daftarKoordinat.push([DATA_LOKASI[i].lat, DATA_LOKASI[i].lng]);
  }

  if (daftarKoordinat.length > 0) {
    peta.fitBounds(daftarKoordinat, { padding: [50, 50] });
  }
}

// Fungsi yang dijalankan saat pengguna mengganti mode radio (Sesuai Urutan / Greedy)
function tanganiGantiMode() {
  perbaruiTampilanRadio();
  if (!document.getElementById("kartu-hasil").hidden) {
    hitungDanTampilkanRute();
  }
}

// Menampilkan animasi penelusuran BFS atau DFS satu per satu dengan marker ungu bernomor
function jalankanAnimasiPenelusuran(jenis) {
  hentikanModeBelajar();
  hentikanAnimasiKendaraan();
  perbaruiSemuaMarker();

  let wadah = document.getElementById("wadah-output-belajar");
  let judul = document.getElementById("judul-belajar");
  let isi = document.getElementById("isi-belajar");

  if (titikAwal === null) {
    judul.textContent = "Pilih titik awal dulu";
    isi.textContent = "Silakan klik salah satu titik di peta sebagai titik awal (S) sebelum menjalankan " + jenis.toUpperCase() + ".";
    wadah.hidden = false;
    return;
  }

  tandaiTombolBelajarAktif(jenis === "bfs" ? "tombol-bfs" : "tombol-dfs");

  let urutan = jenis === "bfs" ? bfs(grafJalan, titikAwal) : dfs(grafJalan, titikAwal);
  judul.textContent = jenis === "bfs" ? "Urutan Penelusuran BFS (Queue):" : "Urutan Penelusuran DFS (Rekursi):";
  isi.textContent = "";
  wadah.hidden = false;

  let daftarTeksLangkah = [];
  let indeksLangkah = 0;

  // Nyalakan satu simpul dan tampilkan ke teks
  function nyalakanLangkahBerikutnya() {
    if (indeksLangkah >= urutan.length) {
      clearInterval(timerAnimasiBelajar);
      timerAnimasiBelajar = null;
      return;
    }

    let idLokasi = urutan[indeksLangkah];
    let nomor = indeksLangkah + 1;
    let lokasi = cariLokasiBerdasarkanId(idLokasi);

    urutanBelajar[idLokasi] = nomor;
    perbaruiSemuaMarker();

    daftarTeksLangkah.push(nomor + ". " + lokasi.nama);
    isi.textContent = daftarTeksLangkah.join("\n");
    indeksLangkah = indeksLangkah + 1;
  }

  // Jalankan langkah pertama seketika agar pengguna langsung melihat perubahan, lalu lanjut berkala
  nyalakanLangkahBerikutnya();
  timerAnimasiBelajar = setInterval(nyalakanLangkahBerikutnya, 650);
}

// Fungsi rekursif pembantu untuk mengubah struktur objek Pohon menjadi teks berindentasi
function susunTeksPohon(simpul, awalan, apakahTerakhir, apakahAkar) {
  let lokasi = cariLokasiBerdasarkanId(simpul.id);
  let baris = "";

  if (apakahAkar) {
    baris = lokasi.nama + " (Akar)\n";
  } else {
    let sambungan = apakahTerakhir ? "└─ " : "├─ ";
    baris = awalan + sambungan + lokasi.nama + "\n";
  }

  let awalanAnak = "";
  if (!apakahAkar) {
    awalanAnak = awalan + (apakahTerakhir ? "   " : "│  ");
  }

  for (let i = 0; i < simpul.anak.length; i++) {
    let anakTerakhir = i === simpul.anak.length - 1;
    baris = baris + susunTeksPohon(simpul.anak[i], awalanAnak, anakTerakhir, false);
  }

  return baris;
}

// Membangun Tree dari BFS titikAwal lalu menampilkannya sebagai pohon berindentasi di panel
function tampilkanPohonDiPanel() {
  hentikanModeBelajar();
  hentikanAnimasiKendaraan();
  perbaruiSemuaMarker();

  let wadah = document.getElementById("wadah-output-belajar");
  let judul = document.getElementById("judul-belajar");
  let isi = document.getElementById("isi-belajar");

  if (titikAwal === null) {
    judul.textContent = "Pilih titik awal dulu";
    isi.textContent = "Silakan klik salah satu titik di peta sebagai titik awal (S) untuk membangun Pohon BFS.";
    wadah.hidden = false;
    return;
  }

  tandaiTombolBelajarAktif("tombol-pohon");

  let akarPohon = buatPohon(grafJalan, titikAwal);
  judul.textContent = "Struktur Pohon (Tree) dari Hasil BFS:";
  isi.textContent = susunTeksPohon(akarPohon, "", true, true);
  wadah.hidden = false;
}

// Titik awal eksekusi program setelah seluruh halaman HTML selesai dimuat
window.onload = function () {
  buatPeta();
  gambarSemuaJalan();
  gambarSemuaMarker();
  sesuaikanZoomPeta();
  perbaruiPanelPilihan();
  perbaruiTampilanRadio();

  // Bangun struktur graf sekali saat halaman siap
  grafJalan = buatGraph(DATA_LOKASI, DATA_JALAN);

  document.getElementById("tombol-hitung").onclick = hitungDanTampilkanRute;
  document.getElementById("tombol-reset").onclick = resetPilihan;
  document.getElementById("mode-urutan").onchange = tanganiGantiMode;
  document.getElementById("mode-greedy").onchange = tanganiGantiMode;

  document.getElementById("tombol-bfs").onclick = function () {
    jalankanAnimasiPenelusuran("bfs");
  };
  document.getElementById("tombol-dfs").onclick = function () {
    jalankanAnimasiPenelusuran("dfs");
  };
  document.getElementById("tombol-pohon").onclick = tampilkanPohonDiPanel;
};

// Pastikan ukuran peta Leaflet menyesuaikan ulang jika jendela browser diubah ukurannya
window.onresize = function () {
  if (peta) {
    peta.invalidateSize();
  }
};