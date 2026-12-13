# NARA STAY

> **Your Comfort, Our Priority.**

NARA STAY adalah website reservasi hotel butik fiktif dengan konsep modern, hangat, dan minimalis. Proyek ini dibuat untuk Ujian Akhir Semester (UAS) mata kuliah **Pemrograman Web 1**.

## Identitas

- **Nama:** Tia Marcelina
- **NIM:** 241091700037
- **Nomor absensi:** 27
- **Tema:** Website Reservasi Hotel atau Penginapan
- **Mata kuliah:** Pemrograman Web 1 (3 SKS)
- **Program studi:** Sistem Informasi S-1, Universitas Pamulang Kampus Serang
- **Semester:** 5, Ganjil TA 2026/2027

## Deskripsi Proyek

NARA STAY adalah website hotel satu halaman (*single page*) yang menampilkan informasi tipe kamar, fasilitas, harga, dan ketersediaan, serta menyediakan formulir reservasi simulasi. Pengunjung dapat mencari ketersediaan kamar berdasarkan tanggal, memilih tipe kamar, mengisi formulir reservasi, lalu melihat dan mengelola data pemesanan yang tersimpan.

Website ini adalah **simulasi**. Tidak ada database maupun backend. Data kamar dibaca dari file JSON dengan AJAX, dan data reservasi disimpan di browser pengunjung menggunakan Local Storage. Nama hotel, alamat, kontak, dan harga adalah data fiktif.

## Tujuan Pembuatan

1. Menerapkan HTML, CSS, JavaScript, DOM, *event handling*, jQuery, dan AJAX dalam satu website interaktif sesuai tema yang ditetapkan.
2. Membantu pengunjung mengetahui tipe kamar, harga, dan ketersediaan sebelum memesan.
3. Menyediakan alur reservasi yang jelas, lengkap dengan validasi input dan umpan balik yang mudah dipahami.
4. Menunjukkan pengelolaan data sederhana (tambah, tampil, hapus) menggunakan array dan Local Storage.
5. Menghasilkan tampilan yang rapi dan nyaman di komputer maupun smartphone.

## Alur Penggunaan

1. Pengunjung membuka halaman utama dan melihat informasi hotel.
2. Pengunjung mengisi tanggal check-in, check-out, dan jumlah tamu pada kotak pencarian, lalu menekan **Cek Ketersediaan**.
3. Halaman menggulir ke daftar kamar. Setiap kartu menampilkan jumlah unit yang tersedia dan statusnya.
4. Pengunjung menekan **Pesan Kamar**. Tipe kamar, tanggal, dan jumlah tamu terisi otomatis di formulir reservasi.
5. Pengunjung melengkapi data diri. Ringkasan biaya dihitung otomatis.
6. Setelah formulir valid dan disimpan, data muncul di tabel manajemen reservasi dan dapat dihapus kapan saja.

## Fitur Website

### Tampilan dan navigasi

- **Navbar** tetap berada di atas halaman. Di posisi paling atas navbar transparan dengan teks putih. Setelah halaman di-scroll, latarnya berubah menjadi ivory dan teksnya menjadi cokelat tua, dengan transisi halus.
- Menu **hamburger** muncul pada layar kecil (lebar 992px ke bawah) dengan animasi buka-tutup.
- Menu navigasi **menandai bagian yang sedang dilihat** saat halaman di-scroll.
- **Hero section** berisi judul, deskripsi, tombol *Jelajahi Kamar* dan *Pesan Sekarang*, serta kotak pencarian ketersediaan.
- Bagian **About**, **Facilities** (enam fasilitas hotel), **Contact**, dan **Footer**.
- Tampilan responsif untuk laptop, tablet, dan smartphone.

### Daftar kamar dan ketersediaan

- Data kamar **diambil dengan AJAX** dari `data/rooms.json`, lalu kartu kamar dibuat secara dinamis (foto, nama, deskripsi, harga, dan fasilitas).
- Tombol **Lihat Detail** membuka jendela detail kamar (*modal*). Modal dapat ditutup dengan tombol silang, klik di area gelap, atau tombol Escape.
- Tombol **Pesan Kamar** memilihkan tipe kamar di formulir dan menggulir halaman ke formulir.
- Kotak pencarian di hero (**Cek Ketersediaan**) memvalidasi tanggal, menghitung ketersediaan setiap tipe kamar, lalu menggulir halaman ke daftar kamar.
- Setiap kartu menampilkan **total unit**, **jumlah unit yang masih tersedia**, dan **status TERSEDIA atau PENUH**.
- Kamar yang penuh diberi label PENUH dan tombol Pesan Kamar-nya dinonaktifkan. Pengunjung diarahkan memilih tipe lain atau tanggal berbeda, dan detail kamar tetap dapat dilihat.
- Ketersediaan dihitung dari **total unit dikurangi reservasi bertipe sama yang periode menginapnya bertumpang tindih** dengan tanggal pencarian. Tanggal check-out tidak dihitung sebagai malam menginap.
- Ketersediaan **diperbarui otomatis** setiap kali reservasi ditambah atau dihapus. Hasil pencarian dapat dihapus dengan tombol *Hapus Pencarian*.
- Jika data kamar gagal dimuat, muncul pesan kesalahan beserta tombol *Coba Muat Ulang*.

### Formulir reservasi

Kolom formulir: nama lengkap, email, nomor telepon, tipe kamar, tanggal check-in, tanggal check-out, jumlah tamu, dan catatan tambahan (opsional, maksimal 150 karakter dengan penghitung karakter). Kolom wajib diberi tanda `*`.

Validasi dilakukan dengan JavaScript, bukan validasi bawaan browser, dan menampilkan pesan kesalahan yang spesifik pada setiap kolom:

- **Nama:** wajib diisi, minimal 3 karakter, hanya huruf dan spasi.
- **Email:** wajib diisi dan formatnya harus benar.
- **Telepon:** wajib diisi, berupa nomor seluler Indonesia yang diawali `08`, `62`, atau `+62` dengan total 10 sampai 13 digit.
- **Tipe kamar:** wajib dipilih.
- **Check-in:** wajib diisi dan tidak boleh sebelum hari ini.
- **Check-out:** wajib diisi, harus setelah check-in, dan maksimal 30 malam dari check-in.
- **Jumlah tamu:** angka 1 sampai 10 dan tidak melebihi kapasitas kamar yang dipilih.
- **Ketersediaan:** reservasi ditolak jika semua unit tipe kamar tersebut sudah terpakai pada tanggal yang dipilih.

Fitur pendukung: **ringkasan biaya otomatis** (tipe kamar, harga per malam, lama menginap, dan total dalam Rupiah), notifikasi keberhasilan atau kesalahan (*toast*), dan pesan kesalahan yang hilang saat kolom diperbaiki.

### Manajemen reservasi

- Reservasi yang berhasil disimpan tampil dalam **tabel**: nomor, nama tamu, tipe kamar, check-in, check-out, jumlah malam, total harga, dan aksi.
- Tombol **Hapus** pada setiap baris, dengan konfirmasi sebelum data dihapus.
- Ringkasan jumlah reservasi dan total nilainya, serta pesan khusus jika belum ada reservasi.
- Data **tetap ada setelah halaman dimuat ulang** karena disimpan di Local Storage.

## Teknologi yang Digunakan

- **HTML5** untuk struktur halaman yang semantik.
- **CSS3** untuk tampilan dan desain responsif.
- **JavaScript (ES6)** untuk logika, validasi, DOM, dan *event handling*.
- **jQuery 3.7.1** (CDN) untuk manipulasi elemen, efek tampilan, dan event.
- **AJAX** dengan `$.ajax()` untuk mengambil data kamar.
- **JSON** sebagai sumber data tipe kamar (`data/rooms.json`).
- **Local Storage** untuk menyimpan data reservasi di browser.
- **Google Fonts** (Cormorant Garamond untuk judul, Jost untuk isi) dan **Bootstrap Icons 1.11.3** (CDN, hanya untuk ikon). Tata letak dan gaya ditulis sendiri di `style.css`.

## Penerapan Materi Pemrograman Web 1

- **HTML semantik:** `header`, `nav`, `main`, `section`, `article`, `figure`, `aside`, dan `footer`. Setiap input formulir memiliki `label`.
- **CSS responsif:** variabel CSS untuk palet warna, Flexbox dan CSS Grid untuk tata letak, media query pada lebar 992px dan 600px, transisi halus, serta aturan `prefers-reduced-motion`.
- **JavaScript:** variabel dan konstanta (string, angka, array, objek, `null`), operator, percabangan `if`/`else`, fungsi, array `rooms` dan `reservations`, serta perulangan `for`, `for...of`, dan `forEach`. Pernyataan `break` dan `continue` dipakai di `sisaUnit()`, `renderReservations()`, dan `updateActiveLink()`.
- **DOM dan event handling:** `getElementById`, `createElement`, `appendChild`, `textContent`, `innerHTML`, `setAttribute`, dan `classList`. Event ditangani dengan `addEventListener()` untuk `submit`, `change`, `input`, `reset`, `click`, dan `keydown`, serta `preventDefault()` pada formulir.
- **jQuery:** selector ID, class, dan tag; `.text()`, `.html()`, `.val()`, `.append()`, `.remove()`, dan `.empty()`; efek `.fadeIn()`, `.fadeOut()`, `.slideToggle()`, `.slideUp()`, dan `.toggle()`; event `click`, `scroll`, `resize`, `keyup`, dan `blur`; serta `.on()` dengan delegasi untuk kartu kamar dan tombol hapus yang dibuat secara dinamis.
- **AJAX dan JSON:** `$.ajax()` dengan `.done()` dan `.fail()` untuk mengambil `data/rooms.json` tanpa memuat ulang halaman. Pesan kegagalan tampil di halaman, sedangkan pesan keberhasilan dicatat di Console.
- **Local Storage:** `JSON.stringify()` dan `JSON.parse()` untuk menyimpan dan membaca data reservasi.

## Struktur Folder

UAS/
├── index.html            # Halaman utama (single page)
├── README.md             # Dokumentasi proyek
├── css/
│   └── style.css         # Seluruh gaya dan desain responsif
├── js/
│   └── script.js         # JavaScript, DOM, event, jQuery, AJAX
├── data/
│   └── rooms.json        # Data tipe kamar (diambil lewat AJAX)
└── gambar/               # Semua foto yang dipakai website
    ├── about.jpeg
    ├── hero.jpeg
    ├── standard.jpeg
    ├── deluxe.jpeg
    ├── executive.jpeg
    ├── screenshot-beranda.jpeg
    ├── screenshot-formulir.jpeg
    ├── screenshot-hp.jpeg
    ├── screenshot-kamar.jpeg
    └── screenshot-reservasi.jpeg


Nama file foto di atas adalah yang dipanggil oleh `index.html` dan `data/rooms.json`. Nama dan ekstensinya harus sama persis (termasuk huruf kecil) dengan isi folder `gambar/`.

## Tipe Kamar dan Fasilitas

Data berikut berasal dari `data/rooms.json`. Harga adalah harga simulasi.

**Standard Room**
- Rp250.000 per malam, maksimal 2 tamu, 5 unit.
- Kamar hangat dengan tata ruang ringkas dan tempat tidur empuk, cocok untuk perjalanan singkat.
- Fasilitas: Air Conditioner, Wi-Fi, Televisi, Kamar mandi pribadi, Perlengkapan mandi.

**Deluxe Room**
- Rp400.000 per malam, maksimal 3 tamu, 4 unit.
- Ruang lebih lega dengan nuansa cokelat dan krem yang lembut.
- Fasilitas: Air Conditioner, Wi-Fi, Smart TV, Sarapan, Kamar mandi pribadi, Water heater.

**Executive Room**
- Rp600.000 per malam, maksimal 4 tamu, 2 unit.
- Kamar terbaik dengan bathtub dan jendela besar menghadap kota.
- Fasilitas: Air Conditioner, Wi-Fi, Smart TV, Bathtub, Sarapan, Pemandangan kota, Mesin kopi dan teh.

**Fasilitas hotel** (bagian *Our Facilities*): Free Wi-Fi, Restaurant, Swimming Pool, 24 Hours Service, Parking Area, dan Room Service.

**Informasi kontak simulasi:** NARA STAY Boutique Hotel, Jl. Kenangan Indah No. 17, Serang, Banten 42111. Telepon (0819) 9882-9600, email reservasi@narastay.com. Resepsionis 24 jam, check-in pukul 14.00, check-out pukul 12.00.

## Cara Menjalankan Website

Website harus dijalankan melalui server lokal karena fitur AJAX tidak dapat membaca `rooms.json` jika `index.html` dibuka langsung dengan klik ganda (alamat `D:/doc.semstr5/UAS`). Gunakan **Visual Studio Code dengan ekstensi Live Server**.

1. Unduh atau *clone* repository ini, lalu ekstrak jika berbentuk ZIP.
2. Buka **Visual Studio Code**.
3. Instal ekstensi **Live Server** (pembuat: Ritwick Dey) melalui menu Extensions (`Ctrl + Shift + X`).
4. Pilih **File > Open Folder**, lalu buka folder proyek (folder yang berisi `index.html`).
5. Klik kanan pada `index.html`, lalu pilih **Open with Live Server**. Alternatifnya, klik tombol **Go Live** di pojok kanan bawah VS Code.
6. Browser akan terbuka otomatis, biasanya di `http://127.0.0.1:5500`.

Catatan:

- Hubungkan komputer ke internet karena jQuery, Google Fonts, dan Bootstrap Icons dimuat dari CDN.
- Jika daftar kamar menampilkan pesan gagal memuat, pastikan website dibuka lewat Live Server, lalu klik *Coba Muat Ulang*.
- Pesan keberhasilan AJAX tidak ditampilkan kepada pengunjung. Pesan itu dicatat di **Console** browser (tekan `F12`, buka tab Console, lalu muat ulang halaman).

## Penyimpanan Data (Local Storage)

Data reservasi disimpan di Local Storage browser dengan kunci:

narastay_reservations

Nilainya berupa array JSON. Setiap reservasi menyimpan `id`, `nama`, `email`, `telepon`, `kamarId`, `kamarNama`, `checkin`, `checkout`, `tamu`, `catatan`, `malam`, `hargaPerMalam`, dan `total`.

- Data tetap tersedia setelah halaman dimuat ulang atau browser ditutup.
- Data hanya ada di **browser dan perangkat yang sama**. Browser atau perangkat lain tidak melihat data tersebut.
- Perhitungan ketersediaan kamar membaca data ini.
- Untuk melihat atau menghapus data secara manual: tekan `F12`, buka tab **Application**, pilih **Local Storage**, lalu pilih alamat website. Data juga dapat dihapus satu per satu lewat tombol *Hapus* pada tabel reservasi.

## Screenshot

- Beranda (hero dan pencarian ketersediaan): [gambar/screenshot-beranda.jpeg]
- Daftar kamar dan status ketersediaan: [gambar/screenshot-kamar.jpeg]
- Formulir reservasi dan validasi: [gambar/screenshot-formulir.jpeg]
- Manajemen reservasi: [gambar/screenshot-reservasi.jpeg]
- Tampilan smartphone: [gambar/screenshot-hp.jpeg]

## Link Repository GitHub

[Repository NARA STAY](https://github.com/tia-dev07/nara-stay)

## Link Website (GitHub Pages)

[Website NARA STAY](https://tia-dev07.github.io/nara-stay/)


<details>
<summary>Cara mengaktifkan GitHub Pages</summary>

1. Unggah seluruh isi proyek ke repository GitHub (pastikan `index.html` berada di folder utama).
2. Buka **Settings > Pages**.
3. Pada **Build and deployment**, pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
4. Simpan, tunggu beberapa menit, lalu tautan website akan muncul di halaman yang sama.
</details>

## Video Demonstrasi

Video tutorial dan demonstrasi fitur: **[https://youtu.be/F64WzQvknns]**

## Catatan

- Seluruh data (nama hotel, alamat, kontak, harga, dan ketersediaan) adalah fiktif untuk keperluan tugas.
- Tidak ada proses pembayaran, pengiriman email, atau penyimpanan ke server.
- Proyek ini dikerjakan secara individu sebagai UAS Pemrograman Web 1.
