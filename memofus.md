# Project Brief: 3D Interactive Shadow Box "Museum of Us"

Buatkan proyek website 3D interaktif berupa diorama *shadow box* (kotak bingkai kayu 3D) bertema **"Museum of Us"** menggunakan **Vite**, **Three.js**, dan **GSAP**.

## 1. Setup & Arsitektur Proyek
- Inisialisasi proyek **Vite** (Vanilla JavaScript atau TypeScript) dengan dependensi `three` dan `gsap`.
- Pisahkan kode menjadi modul yang rapi (`src/config.js`, `src/box.js`, `src/gallery.js`, `src/miniatures.js`, `src/lighting.js`, `src/main.js`).
- Pastikan proyek langsung berjalan mulus dengan `npm install` dan `npm run dev`, responsif di desktop maupun mobile, dan bebas error di console.

## 2. Konfigurasi Mudah Diedit (`src/config.js`)
Buat satu file konfigurasi utama agar user mudah mengganti konten tanpa mengutak-atik kode 3D:
- `titleText`: `"MUSEUM OF US"` (teks di bingkai kayu bagian bawah).
- `glassQuote`: `"Here's to forever & always"` (tulisan tangan/script di kaca akrilik bagian atas).
- `photos`: Array berisi **7 objek foto** (1 foto utama besar di tengah, 3 foto di sisi kiri, 3 foto di sisi kanan). Masing-masing memiliki:
  - `id`, `title`, `date`, `caption`, dan `imageUrl` (gunakan placeholder warna/canvas estetik terlebih dahulu agar langsung tampil tanpa broken image).

## 3. Struktur Shadow Box (`src/box.js`)
Bangun kotak kayu 3D dengan proporsi persegi panjang (sekitar lebar `6.4`, tinggi `5.0`, kedalaman `1.6` unit):
- **Bingkai Kayu Luar:** Warna kayu natural hangat (*warm oak / beige wood*) dengan tekstur serat kayu halus.
- **Dinding Belakang (Atas):** Wallpaper bermotif floral vintage lembut (bisa di-generate secara prosedural via `CanvasTexture`).
- **Dinding Belakang (Bawah):** Panel kayu vertikal (*wainscoting*) berwarna krem/putih gading setinggi ~35% bagian bawah kotak.
- **Lantai Rak:** Tekstur karpet/lantai krem berpola halus.
- **Kaca Akrilik Depan:** Material transparan (`MeshPhysicalMaterial` dengan `transmission`/opacity tipis dan pantulan halus). Tempelkan `CanvasTexture` transparan untuk teks tulisan tangan di bagian atas kaca dan teks `"MUSEUM OF US"` di bingkai bawah.

## 4. Galeri Foto Interaktif (`src/gallery.js`)
- Susun **7 bingkai foto 3D** (bingkai warna hitam/emas tipis dengan *matboard* putih di dalamnya) menempel di dinding wallpaper sesuai tata letak galeri:
  - 1 bingkai vertikal besar tepat di tengah.
  - 3 bingkai di kiri (1 sedang di paling kiri, 2 kecil bertumpuk di sebelahnya).
  - 3 bingkai di kanan (1 horizontal di atas, 2 kecil sejajar di bawahnya).
- **Interaksi Klik (Raycaster + GSAP):**
  - Saat kursor diarahkan (*hover*) ke bingkai foto, kursor berubah menjadi `pointer` dan bingkai sedikit membesar/berkilau.
  - Saat salah satu foto diklik: kamera melakukan *zoom-in* halus tepat ke depan foto tersebut menggunakan **GSAP**, lalu munculkan kartu UI minimalis di samping/bawah layar berisi **Judul, Tanggal, dan Caption Kenangan**.
  - Sediakan tombol "Kembali" (atau klik di luar foto) untuk mengembalikan kamera ke posisi awal secara halus.

## 5. Pencahayaan & Lampu Sorot (`src/lighting.js`)
- Tambahkan **3 kap lampu sorot kecil** menempel di langit-langit bagian dalam kotak (kiri, tengah, kanan).
- Pasang 3 `SpotLight` berwarna kuning hangat (*warm white*, `#ffdfa8`) yang menyorot ke bawah mengenai deretan foto dan miniatur, lengkap dengan *soft shadows*.
- Tambahkan tombol UI kecil (ikon lampu) untuk menyalakan/mematikan lampu sorot (*Day / Cozy Night Mode*) dengan transisi intensitas cahaya yang halus menggunakan GSAP.

## 6. Miniatur di Rak Bawah (`src/miniatures.js`)
Buat miniatur dekoratif yang tertata rapi di lantai rak bagian bawah secara prosedural (menggunakan kombinasi geometri Three.js yang estetik) dan **pisahkan dalam fungsi tersendiri** agar mudah diganti dengan file `.glb` (`GLTFLoader`) di kemudian hari:
- **Tengah:** 1 lemari laci kayu kecil diapit 2 sofa kulit cokelat (*armchair*), ditambah 1 boneka/karakter bulat lucu di atas lemari.
- **Kiri:** Tumpukan buku mini, 1 kamera vintage kecil di atas buku, dan 1 pot tanaman kering tinggi di pojok kiri.
- **Kanan:** 1 pot tanaman kering tinggi di pojok kanan, dan siluet/figur miniatur pasangan berdiri saling berdampingan di depan rak.

## 7. Kontrol Kamera & Efek Parallax (`src/main.js`)
- Gunakan `OrbitControls` dengan *damping* halus, namun batasi sudut rotasi (`minAzimuthAngle`, `maxAzimuthAngle`, `minPolarAngle`, `maxPolarAngle`) agar user tetap melihat dari arah depan dan tidak tembus ke belakang kotak.
- Tambahkan efek **mouse parallax** tipis saat kamera berada di posisi default sehingga kedalaman antara kaca depan, miniatur, dan dinding foto terasa nyata.
- Tampilkan UI petunjuk singkat di bagian bawah layar: *"Klik foto untuk melihat kenangan • Geser untuk melihat sudut 3D"*.

## 8. Verifikasi Akhir
Setelah semua file selesai dibuat, jalankan `npm run dev` dan pastikan tampilan 3D, animasi zoom foto, serta toggle lampu berfungsi dengan baik tanpa error.