/**
 * Konfigurasi Utama "Museum of Us"
 * Ubah teks bingkai, kutipan kaca, atau daftar 7 foto kenangan di sini
 * tanpa perlu mengubah kode 3D.
 */

export const CONFIG = {
  // Teks terukir/tercetak di bingkai kayu bagian bawah
  titleText: 'MUSEUM OF US',

  // Teks tulisan tangan (script) di kaca akrilik bagian atas
  glassQuote: "Here's to forever & always",

  // Dimensi kotak shadow box (unit Three.js)
  box: {
    width: 6.4,
    height: 5.0,
    depth: 1.6,
    frameThickness: 0.22,
    wainscotingRatio: 0.35, // ~35% tinggi dinding bawah
  },

  // Mode awal pencahayaan: true = Cozy Night (lampu sorot menyala), false = Day Mode
  initialSpotlightsOn: true,

  // Musik latar (isi `audioUrl` misal '/audio/lagu-kita.mp3' dari folder `public/audio/`,
  // atau biarkan kosong '' untuk memakai melodi music-box hangat bawaan)
  music: {
    audioUrl: '/audio/moment.mp3',
    title: 'Musik',
    volume: 1,
  },

  /**
   * 7 Foto Kenangan di Galeri Dinding:
   * - Slot 0: Foto utama vertikal besar di tengah
   * - Slot 1-3: 3 foto di sisi kiri (1 sedang paling kiri + 2 kecil bertumpuk di sebelahnya)
   * - Slot 4-6: 3 foto di sisi kanan (1 horizontal di atas + 2 kecil sejajar di bawahnya)
   *
   * Untuk memakai foto Anda sendiri, cukup isi `imageUrl` dengan path gambar
   * (misal: '/photos/foto-1.jpg' yang diletakkan di folder `public/photos/`).
   * Jika `imageUrl` kosong (''), sistem otomatis menampilkan ilustrasi kanvas estetik.
   */
  photos: [
    {
      id: 'center-main',
      title: 'Senja Pertama di Tepi Laut',
      date: '14 Februari 2023',
      caption:
        'Sore ketika langit berubah jingga keemasan dan kita berdua sepakat bahwa waktu berjalan terlalu cepat saat bersama.',
      imageUrl: '',
      placeholderTheme: 'sunset-coast',
    },
    {
      id: 'left-outer',
      title: 'Kopi Hangat di Sudut Kota',
      date: '02 April 2023',
      caption:
        'Dua cangkir latte, hujan rintik di luar jendela kaca, dan obrolan ringan yang tak terasa menghabiskan tiga jam.',
      imageUrl: '',
      placeholderTheme: 'cozy-cafe',
    },
    {
      id: 'left-top',
      title: 'Jalan Sore Musim Gugur',
      date: '19 Oktober 2023',
      caption:
        'Langkah pelan di bawah deretan daun keemasan sambil saling berbagi earphone dan tawa kecil.',
      imageUrl: '',
      placeholderTheme: 'autumn-walk',
    },
    {
      id: 'left-bottom',
      title: 'Lampu Kota Selepas Hujan',
      date: '11 Desember 2023',
      caption:
        'Pantulan lampu jalan di aspal basah yang membuat malam dingin terasa jauh lebih hangat.',
      imageUrl: '',
      placeholderTheme: 'rainy-lights',
    },
    {
      id: 'right-top',
      title: 'Piknik di Bukit Berangin',
      date: '25 Mei 2024',
      caption:
        'Kain kotak-kotak di atas rumput hijau, langit biru luas, dan angin bukit yang meniup halaman buku kita.',
      imageUrl: '',
      placeholderTheme: 'hill-picnic',
    },
    {
      id: 'right-bottom-left',
      title: 'Malam Bertabur Bintang',
      date: '17 Agustus 2024',
      caption:
        'Duduk berdampingan memandangi langit malam yang jernih, menebak rasi bintang dan merangkai rencana masa depan.',
      imageUrl: '',
      placeholderTheme: 'starry-night',
    },
    {
      id: 'right-bottom-right',
      title: 'Pulang ke Rumah yang Sama',
      date: '29 Desember 2024',
      caption:
        'Momen sederhana di ruang hangat kita — tempat setiap cerita baru selalu menemukan akhirnya yang nyaman.',
      imageUrl: '',
      placeholderTheme: 'warm-home',
    },
  ],

  /**
   * Info untuk 2 karakter miniatur interaktif di atas lemari laci
   * (bisa diklik untuk zoom-in langsung ke masing-masing karakter).
   */
  characters: [
    {
      id: 'capybara',
      title: 'HAI, CAPPY!',
      date: 'A cute Cappybahh with banan hat',
      caption:
        'He love to ragebaiting bunni. But he loves her sooo much (litterally me btw)',
    },
    {
      id: 'pink-bunny',
      title: 'OMG ITS BUNNI!',
      date: 'A lovable pink bunny',
      caption:
        'She hope that she can put cappy in guillotine (real)',
    },
  ],
};
