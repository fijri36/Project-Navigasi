// Daftar lokasi (node) tempat nugas 24 jam di Surabaya.
// Setiap lokasi punya "id" singkat agar mudah dirujuk saat menulis jalan,
// serta "lat" dan "lng" (perkiraan koordinat yang perlu diverifikasi di Google Maps/OSM).
const DATA_LOKASI = [
  {
    id: "ciamso",
    nama: "Ciamso Dharmahusada",
    alamat: "Jl. Raya Dharmahusada Indah Blok D6 No. 79, Surabaya Timur",
    lat: -7.2742,
    lng: 112.7795
  },
  {
    id: "kaladulu",
    nama: "Kaladulu Dharmahusada",
    alamat: "Jl. Raya Dharma Husada Indah No. D-16, Surabaya Timur",
    lat: -7.2756,
    lng: 112.7824
  },
  {
    id: "kopikenangan",
    nama: "Kopi Kenangan Raya Galaxy",
    alamat: "Jl. Dr. Ir. H. Soekarno No. 196 (MERR / Raya Galaxy), Surabaya",
    lat: -7.2544,
    lng: 112.7822
  },
  {
    id: "kogu",
    nama: "Kogu Space Jl. Arif",
    alamat: "Jl. Arif Rahman Hakim No. 59, Sukolilo, Surabaya Timur",
    lat: -7.2879,
    lng: 112.7766
  },
  {
    id: "fourspace",
    nama: "Fourspace Mulyosari",
    alamat: "Jl. Raya Mulyosari No. 181, Mulyorejo, Surabaya Timur",
    lat: -7.2662,
    lng: 112.7955
  },
  {
    id: "cwcoffee",
    nama: "CW Coffee and Eatery",
    alamat: "Jl. Cempaka No. 1, Tegalsari / Genteng, Surabaya",
    lat: -7.2680,
    lng: 112.7440
  }
];

// Daftar jalan penghubung (edge) antar lokasi.
// Setiap pasangan [asal, tujuan] mewakili jalan DUA ARAH, sehingga cukup ditulis sekali.
// Sengaja tidak semua titik dihubungkan langsung agar algoritma Dijkstra benar-benar bekerja mencari rute terdekat.
const DATA_JALAN = [
  ["cwcoffee", "ciamso"],
  ["cwcoffee", "kogu"],
  ["ciamso", "kaladulu"],
  ["ciamso", "kogu"],
  ["kaladulu", "kopikenangan"],
  ["kaladulu", "fourspace"],
  ["kopikenangan", "fourspace"],
  ["fourspace", "kogu"]
];