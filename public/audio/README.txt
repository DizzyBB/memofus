Taruh file musik latar Anda (.mp3 / .ogg / .wav) di dalam folder ini,
lalu masukkan path-nya ke src/config.js pada bagian `music.audioUrl`.

Contoh di src/config.js:
  music: {
    audioUrl: '/audio/lagu-kita.mp3',
    title: 'Lagu Kita',
    volume: 0.45,
  }

Jika `audioUrl` dibiarkan kosong (''), aplikasi otomatis memutar melodi
music-box hangat bawaan.
