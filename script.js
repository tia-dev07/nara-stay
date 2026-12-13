/* =====================================================================
   NARA STAY - script.js
   Isi file (urut dari atas):
   1. Variabel global              6. Simpan, tampil, hapus reservasi
   2. Fungsi bantu                 7. Modal detail kamar
   3. localStorage                 8. Notifikasi (toast)
   4. AJAX: ambil data kamar       9. Event handling (JavaScript murni)
   5. Validasi & hitung total     10. Interaksi jQuery
                                  11. Inisialisasi
   Catatan: jQuery harus dimuat SEBELUM file ini (lihat index.html).
   ===================================================================== */
'use strict';

/* ---------- 1. VARIABEL GLOBAL ---------- */
const STORAGE_KEY = 'narastay_reservations';   // nama kunci di localStorage
const ROOMS_URL = 'data/rooms.json';           // sumber data AJAX
const MAX_NIGHTS = 30;
const MAX_GUESTS = 10;
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ID input pada form reservasi (urutan = urutan tampil) dan ID pesan error-nya
const FIELD_IDS = ['fullName', 'email', 'phone', 'roomType', 'checkin', 'checkout', 'guests'];
const ERROR_IDS = {
  fullName: 'errFullName', email: 'errEmail', phone: 'errPhone', roomType: 'errRoomType',
  checkin: 'errCheckin', checkout: 'errCheckout', guests: 'errGuests'
};
// ID section yang dipantau untuk menandai menu aktif
const SECTION_IDS = ['beranda', 'tentang', 'kamar', 'fasilitas', 'reservasi', 'data-reservasi', 'kontak'];

let rooms = [];          // array data kamar (diisi dari rooms.json lewat AJAX)
let reservations = [];   // array data reservasi (disimpan di localStorage)
let searchPeriod = null; // hasil pencarian ketersediaan: { checkin, checkout, tamu } atau null

/* ---------- 2. FUNGSI BANTU ---------- */
// 250000 -> "Rp250.000"
function formatRupiah(angka) {
  return 'Rp' + Number(angka).toLocaleString('id-ID');
}

// Tanggal hari ini (zona waktu lokal) dalam format YYYY-MM-DD
function getToday() {
  const d = new Date();
  const bulan = String(d.getMonth() + 1).padStart(2, '0');
  const tanggal = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + bulan + '-' + tanggal;
}

// Menambah hari pada tanggal "YYYY-MM-DD"
function addDays(tanggal, jumlah) {
  const d = new Date(tanggal + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + jumlah);
  return d.toISOString().slice(0, 10);
}

// Selisih hari antara check-in dan check-out = jumlah malam
function hitungMalam(checkin, checkout) {
  if (!checkin || !checkout) return 0;
  return Math.round((Date.parse(checkout) - Date.parse(checkin)) / 86400000);
}

// "2026-12-25" -> "25 Des 2026"
function formatTanggal(tanggal) {
  const bagian = tanggal.split('-');
  return parseInt(bagian[2], 10) + ' ' + BULAN[parseInt(bagian[1], 10) - 1] + ' ' + bagian[0];
}

// Mencari satu kamar berdasarkan ID (perulangan for...of)
function getRoomById(id) {
  for (const room of rooms) {
    if (room.id === id) return room;
  }
  return null;
}

// Mengubah posisi halaman ke section tertentu dengan halus
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ---------- 3. LOCALSTORAGE ---------- */
function loadReservations() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    reservations = Array.isArray(data) ? data : [];
  } catch (e) {
    reservations = [];   // data rusak atau localStorage tidak tersedia
  }
}

function saveReservations() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
  } catch (e) {
    showToast('Data tidak dapat disimpan di browser ini.', 'error');
  }
}

/* ---------- 4. AJAX: AMBIL DATA KAMAR DARI rooms.json ---------- */
function loadRooms() {
  const $status = $('#roomStatus');
  $status.removeClass('success error').text('Memuat data kamar...');
  $('#retryRooms').prop('hidden', true);

  $.ajax({ url: ROOMS_URL, method: 'GET', dataType: 'json', cache: false })
    .done(function (data) {
      if (!data || !Array.isArray(data.rooms) || data.rooms.length === 0) {
        handleRoomsError('Format rooms.json tidak sesuai atau datanya kosong.');
        return;
      }
      rooms = data.rooms;
      renderRooms();
      fillRoomSelect();
      updateAvailability();
      updateSummary();
      // Pesan sukses tidak ditampilkan ke pengunjung (informasi teknis); cukup dicatat di Console.
      // Elemen kosong otomatis tersembunyi lewat CSS (.status-message:empty).
      $status.removeClass('success error').text('');
      console.log('Data kamar berhasil dimuat: ' + rooms.length + ' tipe kamar dari ' + ROOMS_URL);
    })
    .fail(function (jqXHR, textStatus, errorThrown) {
      let pesan = 'Gagal memuat data kamar (' + (errorThrown || textStatus) + ').';
      if (location.protocol === 'file:') {
        pesan += ' Buka website lewat Live Server, bukan langsung dari file.';
      }
      handleRoomsError(pesan);
    });
}

function handleRoomsError(pesan) {
  $('#roomStatus').removeClass('success').addClass('error').text(pesan);
  $('#retryRooms').prop('hidden', false);
  $('#roomType').html('<option value="">Data kamar tidak tersedia</option>');
  showToast('Data kamar gagal dimuat.', 'error');
}

// Membuat kartu kamar dengan jQuery dari array rooms
function renderRooms() {
  const $list = $('#roomList').empty();

  $.each(rooms, function (i, room) {
    const $card = $('<article class="room-card"></article>').attr('data-id', room.id);

    const $img = $('<img>').attr({ src: room.gambar, alt: 'Foto ' + room.nama, loading: 'lazy' })
      .on('error', function () { $(this).hide(); });   // foto belum ada: tampil warna cadangan
    $card.append($('<div class="room-img"></div>').append($img));

    const $body = $('<div class="room-body"></div>');
    $body.append($('<h3></h3>').text(room.nama));
    $body.append($('<p class="room-desc"></p>').text(room.deskripsi));
    $body.append($('<p class="room-price"></p>').html('<strong>' + formatRupiah(room.harga) + '</strong> / malam'));
    $body.append($('<div class="room-availability"></div>'));   // diisi oleh updateAvailability()

    const $fasilitas = $('<ul class="room-facilities"></ul>');
    $.each(room.fasilitas, function (j, item) {
      $fasilitas.append($('<li></li>').html('<i class="bi bi-check2"></i>').append($('<span></span>').text(item)));
    });
    $body.append($fasilitas);

    const $aksi = $('<div class="room-actions"></div>');
    $aksi.append($('<button type="button" class="btn btn-outline btn-sm btn-detail"></button>').attr('data-id', room.id).text('Lihat Detail'));
    $aksi.append($('<button type="button" class="btn btn-gold btn-sm btn-book"></button>').attr('data-id', room.id).text('Pesan Kamar'));
    $body.append($aksi);

    $card.append($body).hide();
    $list.append($card);
    $card.delay(i * 120).fadeIn(400);   // muncul bergantian
  });
}

// Mengisi pilihan tipe kamar pada form (DOM murni)
function fillRoomSelect() {
  const select = document.getElementById('roomType');
  select.innerHTML = '';

  const kosong = document.createElement('option');
  kosong.value = '';
  kosong.textContent = 'Pilih tipe kamar';
  select.appendChild(kosong);

  for (let i = 0; i < rooms.length; i++) {
    const opsi = document.createElement('option');
    opsi.value = rooms[i].id;
    opsi.textContent = rooms[i].nama + ' - ' + formatRupiah(rooms[i].harga) + '/malam';
    select.appendChild(opsi);
  }
}

/* ---------- 5. VALIDASI & HITUNG TOTAL ---------- */
// Menghitung sisa unit kamar pada rentang tanggal.
// continue = lewati reservasi kamar lain; break = berhenti jika sudah penuh.
function sisaUnit(room, checkin, checkout) {
  const unit = typeof room.unit === 'number' ? room.unit : 1;
  let terpakai = 0;
  for (const r of reservations) {
    if (r.kamarId !== room.id) continue;
    if (checkin < r.checkout && checkout > r.checkin) terpakai++;   // tanggal bertabrakan
    if (terpakai >= unit) break;
  }
  return unit - terpakai;
}

function hitungTotal(hargaPerMalam, malam) {
  return hargaPerMalam * malam;
}

// Ketersediaan satu tipe kamar pada periode tertentu.
// Rumus: sisa = total unit - jumlah reservasi (tipe sama) yang tanggalnya bertumpang tindih.
// Tanggal check-out tidak dihitung sebagai malam menginap, sehingga tamu lain boleh check-in di hari itu.
function hitungKetersediaan(room, checkin, checkout) {
  const unit = typeof room.unit === 'number' ? room.unit : 1;
  const sisa = sisaUnit(room, checkin, checkout);
  return { unit: unit, sisa: sisa, penuh: sisa <= 0 };
}

// Memperbarui informasi ketersediaan pada setiap kartu kamar + ringkasan pencarian
function updateAvailability() {
  let jumlahTersedia = 0;
  let jumlahPenuh = 0;

  for (const room of rooms) {
    const $card = $('.room-card[data-id="' + room.id + '"]');
    if ($card.length === 0) continue;

    const $box = $card.find('.room-availability').empty();
    const $book = $card.find('.btn-book');
    const unit = typeof room.unit === 'number' ? room.unit : 1;
    $card.removeClass('is-full').find('.room-flag').remove();

    // Belum ada pencarian: tampilkan total unit saja
    if (searchPeriod === null) {
      $box.append($('<p class="avail-count"></p>').text('Total ' + unit + ' unit'));
      $box.append($('<p class="avail-note"></p>').text('Pilih tanggal pada kotak pencarian untuk melihat ketersediaan.'));
      $book.prop('disabled', false).removeAttr('title');
      continue;
    }

    const info = hitungKetersediaan(room, searchPeriod.checkin, searchPeriod.checkout);
    $box.append($('<p class="avail-count"></p>').text('Tersedia ' + info.sisa + ' dari ' + info.unit + ' unit'));
    const $status = $('<p class="avail-status"></p>').text('Status: ');
    $status.append($('<span class="avail-badge"></span>')
      .addClass(info.penuh ? 'full' : 'ok')
      .text(info.penuh ? 'PENUH' : 'TERSEDIA'));
    $box.append($status);

    if (info.penuh) {
      jumlahPenuh++;
      $card.addClass('is-full');
      $card.find('.room-img').append($('<span class="room-flag"></span>').text('PENUH'));
      $box.append($('<p class="avail-note"></p>').text('Penuh pada tanggal ini. Pilih tipe kamar lain atau ubah tanggal menginap.'));
      $book.prop('disabled', true).attr('title', 'Kamar penuh pada tanggal yang dipilih');
    } else {
      jumlahTersedia++;
      $book.prop('disabled', false).removeAttr('title');
      if (typeof room.kapasitas === 'number' && searchPeriod.tamu > room.kapasitas) {
        $box.append($('<p class="avail-note"></p>').text('Kapasitas maksimal ' + room.kapasitas + ' tamu, kurang dari jumlah tamu Anda (' + searchPeriod.tamu + ').'));
      }
    }
  }

  // Ringkasan di atas daftar kamar
  if (searchPeriod === null) {
    $('#availabilityInfo').prop('hidden', true);
    return;
  }
  const malam = hitungMalam(searchPeriod.checkin, searchPeriod.checkout);
  let teks = 'Hasil pencarian ' + formatTanggal(searchPeriod.checkin) + ' - ' + formatTanggal(searchPeriod.checkout) +
    ' (' + malam + ' malam, ' + searchPeriod.tamu + ' tamu): ' + jumlahTersedia + ' dari ' + rooms.length + ' tipe kamar masih tersedia.';
  if (jumlahPenuh > 0) teks += ' Untuk tipe yang penuh, pilih tipe kamar lain atau tanggal berbeda.';
  $('#availabilityText').text(teks);
  $('#availabilityInfo').prop('hidden', false);
}

function getFormData() {
  return {
    nama: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email').value.trim(),
    telepon: document.getElementById('phone').value.trim(),
    kamarId: document.getElementById('roomType').value,
    checkin: document.getElementById('checkin').value,
    checkout: document.getElementById('checkout').value,
    tamu: parseInt(document.getElementById('guests').value, 10),
    catatan: document.getElementById('notes').value.trim()
  };
}

// Mengembalikan objek error: { idInput: 'pesan' }. Objek kosong = data valid.
function validateForm(d) {
  const errors = {};
  const today = getToday();
  const room = getRoomById(d.kamarId);

  // Nama
  if (d.nama === '') errors.fullName = 'Nama lengkap wajib diisi.';
  else if (d.nama.length < 3) errors.fullName = 'Nama minimal 3 karakter.';
  else if (!/^[A-Za-z\s.'-]+$/.test(d.nama)) errors.fullName = 'Nama hanya boleh berisi huruf dan spasi.';

  // Email
  if (d.email === '') errors.email = 'Email wajib diisi.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errors.email = 'Format email belum benar. Contoh: nama@email.com.';

  // Telepon: spasi dan tanda "-" diabaikan, harus nomor seluler Indonesia
  const telepon = d.telepon.replace(/[\s-]/g, '');
  if (telepon === '') errors.phone = 'Nomor telepon wajib diisi.';
  else if (!/^(\+62|62|0)8\d{8,11}$/.test(telepon)) errors.phone = 'Nomor tidak valid. Gunakan format 08xxxxxxxxxx (10-13 digit) atau +628xxxxxxxxx.';

  // Tipe kamar
  if (d.kamarId === '') errors.roomType = 'Pilih tipe kamar terlebih dahulu.';
  else if (!room) errors.roomType = 'Tipe kamar tidak ditemukan. Muat ulang data kamar.';

  // Tanggal
  if (d.checkin === '') errors.checkin = 'Tanggal check-in wajib diisi.';
  else if (d.checkin < today) errors.checkin = 'Tanggal check-in tidak boleh sebelum hari ini.';

  if (d.checkout === '') errors.checkout = 'Tanggal check-out wajib diisi.';
  else if (d.checkin !== '' && d.checkout <= d.checkin) errors.checkout = 'Tanggal check-out harus setelah tanggal check-in.';
  else if (d.checkin !== '' && hitungMalam(d.checkin, d.checkout) > MAX_NIGHTS) errors.checkout = 'Lama menginap maksimal ' + MAX_NIGHTS + ' malam.';

  // Jumlah tamu
  if (isNaN(d.tamu)) errors.guests = 'Jumlah tamu harus berupa angka.';
  else if (d.tamu < 1) errors.guests = 'Jumlah tamu minimal 1 orang.';
  else if (d.tamu > MAX_GUESTS) errors.guests = 'Jumlah tamu maksimal ' + MAX_GUESTS + ' orang.';
  else if (room && typeof room.kapasitas === 'number' && d.tamu > room.kapasitas) {
    errors.guests = room.nama + ' hanya untuk maksimal ' + room.kapasitas + ' tamu.';
  }

  // Ketersediaan unit (hanya dicek bila data lain sudah benar)
  if (room && !errors.checkin && !errors.checkout && !errors.roomType) {
    if (sisaUnit(room, d.checkin, d.checkout) <= 0) {
      errors.roomType = room.nama + ' sudah penuh pada tanggal tersebut. Pilih tanggal atau tipe kamar lain.';
    }
  }
  return errors;
}

function clearErrors() {
  for (const id of FIELD_IDS) {
    document.getElementById(ERROR_IDS[id]).textContent = '';
    document.getElementById(id).classList.remove('invalid');
  }
}

function showErrors(errors) {
  clearErrors();
  let pertama = null;
  for (const id of FIELD_IDS) {
    if (!errors[id]) continue;
    document.getElementById(ERROR_IDS[id]).textContent = errors[id];
    document.getElementById(id).classList.add('invalid');
    if (pertama === null) pertama = id;
  }
  if (pertama !== null) document.getElementById(pertama).focus();
}

// Memperbarui panel "Ringkasan Biaya"
function updateSummary() {
  const d = getFormData();
  const room = getRoomById(d.kamarId);
  const malam = hitungMalam(d.checkin, d.checkout);

  document.getElementById('sumRoom').textContent = room ? room.nama : '-';
  document.getElementById('sumPrice').textContent = room ? formatRupiah(room.harga) : '-';

  if (malam > 0) {
    document.getElementById('sumNights').textContent = malam + ' malam';
    document.getElementById('sumTotal').textContent = room ? formatRupiah(hitungTotal(room.harga, malam)) : 'Rp0';
  } else {
    document.getElementById('sumNights').textContent = '-';
    document.getElementById('sumTotal').textContent = 'Rp0';
  }
}

/* ---------- 6. SIMPAN, TAMPIL, HAPUS RESERVASI ---------- */
function addReservation(d) {
  const room = getRoomById(d.kamarId);
  const malam = hitungMalam(d.checkin, d.checkout);
  const reservasi = {
    id: 'RSV' + Date.now(),
    nama: d.nama, email: d.email, telepon: d.telepon,
    kamarId: room.id, kamarNama: room.nama,
    checkin: d.checkin, checkout: d.checkout, tamu: d.tamu, catatan: d.catatan,
    malam: malam, hargaPerMalam: room.harga, total: hitungTotal(room.harga, malam)
  };
  reservations.push(reservasi);
  saveReservations();
  updateAvailability();
  return reservasi;
}

function deleteReservation(id) {
  reservations = reservations.filter(function (r) { return r.id !== id; });
  saveReservations();
  renderReservations();
  updateAvailability();
}

// Menampilkan array reservations ke tabel (DOM: createElement + appendChild)
function renderReservations() {
  const tbody = document.getElementById('reservationBody');
  tbody.textContent = '';
  let totalNilai = 0;

  for (let i = 0; i < reservations.length; i++) {
    const r = reservations[i];
    const tr = document.createElement('tr');

    const kolom = [i + 1, r.nama, r.kamarNama, formatTanggal(r.checkin), formatTanggal(r.checkout), r.malam, formatRupiah(r.total)];
    for (const isi of kolom) {
      const td = document.createElement('td');
      td.textContent = isi;
      tr.appendChild(td);
    }

    const tdAksi = document.createElement('td');
    const tombol = document.createElement('button');
    tombol.type = 'button';
    tombol.className = 'btn-delete';
    tombol.setAttribute('data-id', r.id);
    tombol.setAttribute('aria-label', 'Hapus reservasi atas nama ' + r.nama);
    tombol.innerHTML = '<i class="bi bi-trash"></i> Hapus';
    tdAksi.appendChild(tombol);
    tr.appendChild(tdAksi);
    tbody.appendChild(tr);

    if (typeof r.total !== 'number') continue;   // lewati data rusak saat menjumlahkan
    totalNilai += r.total;
  }

  const adaData = reservations.length > 0;
  $('.table-wrap').toggle(adaData);
  $('#emptyMessage').toggle(!adaData);
  $('#reservationSummary').text(adaData
    ? reservations.length + ' reservasi tersimpan, total nilai ' + formatRupiah(totalNilai) + '.'
    : '');
}

/* ---------- 7. MODAL DETAIL KAMAR ---------- */
function openModal(id) {
  const room = getRoomById(id);
  if (!room) return;

  $('#modalImage').attr({ src: room.gambar, alt: 'Foto ' + room.nama }).show();
  $('#modalTitle').text(room.nama);
  $('#modalDesc').text(room.deskripsi);
  $('#modalPrice').html(formatRupiah(room.harga) + ' <small>/ malam</small>');

  const $daftar = $('#modalFacilities').empty();
  $.each(room.fasilitas, function (i, item) {
    $daftar.append($('<li></li>').html('<i class="bi bi-check2"></i>').append($('<span></span>').text(item)));
  });
  if (typeof room.kapasitas === 'number') {
    $daftar.append($('<li></li>').html('<i class="bi bi-people"></i>').append($('<span></span>').text('Maksimal ' + room.kapasitas + ' tamu')));
  }

  $('#modalBook').attr('data-id', room.id);
  const penuh = searchPeriod !== null && hitungKetersediaan(room, searchPeriod.checkin, searchPeriod.checkout).penuh;
  $('#modalBook').prop('disabled', penuh).text(penuh ? 'Penuh pada Tanggal Ini' : 'Pesan Kamar Ini');
  $('#roomModal').prop('hidden', false).hide().fadeIn(250);
  $('body').addClass('no-scroll');
  $('#closeModal').trigger('focus');
}

function closeModal() {
  if ($('#roomModal').prop('hidden')) return;
  $('#roomModal').fadeOut(200, function () {
    $(this).prop('hidden', true).css('display', '');
  });
  $('body').removeClass('no-scroll');
}

// Memilih kamar dari kartu atau modal -> mengisi form lalu menggulir ke form
function selectRoom(id) {
  const room = getRoomById(id);
  if (room && searchPeriod !== null && hitungKetersediaan(room, searchPeriod.checkin, searchPeriod.checkout).penuh) {
    showToast(room.nama + ' sudah penuh pada tanggal yang Anda cari. Pilih tipe kamar lain atau tanggal berbeda.', 'error');
    return;
  }
  $('#roomType').val(id);
  clearFieldError('roomType');

  // Jika pengunjung sudah mencari ketersediaan, tanggal dan jumlah tamu ikut terisi
  if (searchPeriod !== null) {
    $('#checkin').val(searchPeriod.checkin);
    $('#checkout').val(searchPeriod.checkout);
    $('#guests').val(searchPeriod.tamu);
    updateCheckoutMin();
    clearFieldError('checkin');
    clearFieldError('checkout');
    clearFieldError('guests');
  }
  updateSummary();
  scrollToSection('reservasi');
  setTimeout(function () { document.getElementById('fullName').focus({ preventScroll: true }); }, 700);
}

function clearFieldError(id) {
  $('#' + id).removeClass('invalid');
  $('#' + ERROR_IDS[id]).text('');
}

/* ---------- 8. NOTIFIKASI (TOAST) ---------- */
function showToast(pesan, jenis) {
  const $toast = $('<div class="toast"></div>').addClass('toast-' + jenis).text(pesan).hide();
  $('#toastContainer').append($toast);
  $toast.fadeIn(200).delay(3800).fadeOut(400, function () { $(this).remove(); });
}

/* ---------- 9. EVENT HANDLING (JAVASCRIPT MURNI) ---------- */
function handleReservationSubmit(event) {
  event.preventDefault();               // cegah form reload halaman
  const data = getFormData();
  const errors = validateForm(data);

  if (Object.keys(errors).length > 0) {
    showErrors(errors);
    const kamarPenuh = errors.roomType && errors.roomType.indexOf('penuh') !== -1;
    showToast(kamarPenuh ? errors.roomType : 'Data belum lengkap atau belum sesuai. Periksa kolom yang ditandai merah.', 'error');
    return;
  }

  clearErrors();
  const baru = addReservation(data);
  renderReservations();
  event.target.reset();                 // kosongkan form (event 'reset' memperbarui ringkasan)
  showToast('Reservasi atas nama ' + baru.nama + ' berhasil disimpan. Total ' + formatRupiah(baru.total) + '.', 'success');
  setTimeout(function () { scrollToSection('data-reservasi'); }, 500);
}

// Tombol pencarian di hero: validasi -> hitung ketersediaan -> tampilkan di daftar kamar
function handleHeroSearch(event) {
  event.preventDefault();
  const checkin = $('#heroCheckin').val();
  const checkout = $('#heroCheckout').val();
  const tamu = parseInt($('#heroGuests').val(), 10);
  let pesan = '';

  if (!checkin) pesan = 'Isi tanggal check-in terlebih dahulu.';
  else if (checkin < getToday()) pesan = 'Tanggal check-in tidak boleh sebelum hari ini.';
  else if (!checkout) pesan = 'Isi tanggal check-out terlebih dahulu.';
  else if (checkout <= checkin) pesan = 'Tanggal check-out harus setelah tanggal check-in.';
  else if (hitungMalam(checkin, checkout) > MAX_NIGHTS) pesan = 'Lama menginap maksimal ' + MAX_NIGHTS + ' malam.';
  else if (isNaN(tamu) || tamu < 1 || tamu > MAX_GUESTS) pesan = 'Jumlah tamu harus berupa angka 1 sampai ' + MAX_GUESTS + '.';
  else if (rooms.length === 0) pesan = 'Data kamar belum dimuat. Coba muat ulang data kamar terlebih dahulu.';

  $('#heroError').text(pesan);
  if (pesan !== '') return;

  searchPeriod = { checkin: checkin, checkout: checkout, tamu: tamu };
  updateAvailability();

  let tersedia = 0;
  for (const room of rooms) {
    if (!hitungKetersediaan(room, checkin, checkout).penuh) tersedia++;
  }
  if (tersedia > 0) {
    showToast(tersedia + ' dari ' + rooms.length + ' tipe kamar tersedia pada tanggal tersebut.', 'success');
  } else {
    showToast('Semua tipe kamar penuh pada tanggal tersebut. Coba pilih tanggal lain.', 'error');
  }
  scrollToSection('kamar');   // arahkan ke daftar kamar, bukan ke formulir
}

// Check-out minimal sehari setelah check-in
function updateCheckoutMin() {
  const checkin = document.getElementById('checkin').value;
  document.getElementById('checkout').min = checkin ? addDays(checkin, 1) : addDays(getToday(), 1);
}

function setDateLimits() {
  const today = getToday();
  const besok = addDays(today, 1);
  document.getElementById('checkin').min = today;
  document.getElementById('heroCheckin').min = today;
  document.getElementById('checkout').min = besok;
  document.getElementById('heroCheckout').min = besok;
}

function bindVanillaEvents() {
  const form = document.getElementById('reservationForm');

  form.addEventListener('submit', handleReservationSubmit);
  document.getElementById('searchForm').addEventListener('submit', handleHeroSearch);

  // change: pilihan kamar dan tanggal -> hitung ulang total
  ['roomType', 'checkin', 'checkout'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', function () {
      if (id === 'checkin') updateCheckoutMin();
      updateSummary();
    });
  });

  // input: jumlah tamu dan catatan
  document.getElementById('guests').addEventListener('input', updateSummary);
  document.getElementById('notes').addEventListener('input', function (e) {
    document.getElementById('notesCount').textContent = e.target.value.length;
  });

  // heroCheckin mengatur batas minimum heroCheckout
  document.getElementById('heroCheckin').addEventListener('change', function (e) {
    if (e.target.value) document.getElementById('heroCheckout').min = addDays(e.target.value, 1);
  });

  // Tombol reset: bersihkan error dan ringkasan setelah form dikosongkan
  form.addEventListener('reset', function () {
    setTimeout(function () {
      clearErrors();
      updateSummary();
      updateCheckoutMin();
      document.getElementById('notesCount').textContent = '0';
    }, 0);
  });

  // click: tombol coba muat ulang AJAX
  document.getElementById('retryRooms').addEventListener('click', loadRooms);

  // keyboard: Escape menutup modal
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });
}

/* ---------- 10. INTERAKSI jQUERY ---------- */
// Navbar berubah warna saat halaman di-scroll (class "scrolled" dipakai style.css)
function updateNavbar() {
  if ($(window).scrollTop() > 50) {
    $('#navbar').addClass('scrolled');
  } else {
    $('#navbar').removeClass('scrolled');
  }
}

// Menandai menu navigasi sesuai section yang sedang terlihat
function updateActiveLink() {
  const posisi = $(window).scrollTop() + 140;
  let aktif = 'beranda';

  for (let i = 0; i < SECTION_IDS.length; i++) {
    const $section = $('#' + SECTION_IDS[i]);
    if ($section.length === 0) continue;
    if (posisi >= $section.offset().top) aktif = SECTION_IDS[i];
    else break;
  }
  if (aktif === 'data-reservasi') aktif = 'reservasi';   // tabel dianggap bagian Reservasi

  $('.nav-link').removeClass('active');
  $('.nav-link[href="#' + aktif + '"]').addClass('active');
}

function closeMobileMenu() {
  $('#navMenu').slideUp(200);
  $('#menuToggle').attr('aria-expanded', 'false').find('i').removeClass('bi-x-lg').addClass('bi-list');
}

function bindJQueryEvents() {
  // Scroll
  $(window).on('scroll', function () {
    updateNavbar();
    updateActiveLink();
  });

  // Resize: kembali ke desktop -> reset menu mobile
  $(window).on('resize', function () {
    if ($(window).width() > 992) {
      $('#navMenu').removeAttr('style');
      $('#menuToggle').attr('aria-expanded', 'false').find('i').removeClass('bi-x-lg').addClass('bi-list');
    }
  });

  // Menu hamburger (click + efek slide)
  $('#menuToggle').on('click', function () {
    const terbuka = $(this).attr('aria-expanded') === 'true';
    $(this).attr('aria-expanded', String(!terbuka));
    $(this).find('i').toggleClass('bi-list bi-x-lg');
    $('#navMenu').slideToggle(250);
  });
  $('#navMenu a').on('click', function () {
    if ($(window).width() <= 992) closeMobileMenu();
  });

  // Elemen kartu kamar dibuat dinamis -> pakai .on() dengan delegasi
  $('#roomList').on('click', '.btn-detail', function () {
    openModal($(this).attr('data-id'));
  });
  $('#roomList').on('click', '.btn-book', function () {
    selectRoom($(this).attr('data-id'));
  });

  // Hapus hasil pencarian ketersediaan
  $('#resetAvailability').on('click', function () {
    searchPeriod = null;
    updateAvailability();
    showToast('Pencarian ketersediaan dihapus.', 'success');
  });

  // Modal
  $('#closeModal').on('click', closeModal);
  $('#roomModal').on('click', function (e) {
    if (e.target === this) closeModal();   // klik area gelap di luar kotak
  });
  $('#modalBook').on('click', function () {
    const id = $(this).attr('data-id');
    closeModal();
    selectRoom(id);
  });

  // Hapus reservasi: tombol dibuat dinamis -> .on() delegasi
  $('#reservationBody').on('click', '.btn-delete', function () {
    const id = $(this).attr('data-id');
    let nama = '';
    for (const r of reservations) {
      if (r.id === id) { nama = r.nama; break; }
    }
    if (!confirm('Hapus reservasi atas nama ' + nama + '?')) return;

    $(this).closest('tr').fadeOut(300, function () {
      $(this).remove();
      deleteReservation(id);
      showToast('Reservasi atas nama ' + nama + ' telah dihapus.', 'success');
    });
  });

  // Form: hapus pesan error saat pengguna mulai memperbaiki isian
  $('#reservationForm').on('input change', 'input, select, textarea', function () {
    if (ERROR_IDS[this.id]) clearFieldError(this.id);
  });

  // keyup: nomor telepon hanya boleh angka, +, spasi, dan -
  $('#phone').on('keyup', function () {
    $(this).val($(this).val().replace(/[^0-9+\s-]/g, ''));
  });

  // blur: rapikan spasi pada nama saat kolom ditinggalkan
  $('#fullName').on('blur', function () {
    $(this).val($.trim($(this).val()).replace(/\s+/g, ' '));
  });

  // Toast bisa ditutup dengan klik
  $('#toastContainer').on('click', '.toast', function () {
    $(this).stop(true, true).fadeOut(150, function () { $(this).remove(); });
  });
}

/* ---------- 11. INISIALISASI ---------- */
$(function () {
  $('#year').text(new Date().getFullYear());
  setDateLimits();
  loadReservations();
  renderReservations();
  bindVanillaEvents();
  bindJQueryEvents();
  updateNavbar();         // set kondisi awal navbar (jika halaman di-refresh di tengah)
  updateActiveLink();
  loadRooms();            // AJAX
});