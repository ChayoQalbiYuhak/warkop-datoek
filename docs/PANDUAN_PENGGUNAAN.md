# Panduan Penggunaan — Warkop Datoek

Panduan ini ditujukan untuk **owner** dan **kasir** Warkop Datoek. Aplikasi berjalan
di browser (disarankan Chrome/Edge versi terbaru) dan dapat dipakai di komputer
kasir maupun ponsel.

- Alamat lokal saat pengembangan: `http://localhost:3000`
- Alamat produksi: domain Vercel yang diberikan saat deploy
- Zona waktu laporan: **Asia/Jakarta (WIB)**

## Daftar Isi

1. [Masuk dan Keluar](#1-masuk-dan-keluar)
2. [Hak Akses](#2-hak-akses)
3. [Panduan Kasir](#3-panduan-kasir)
4. [Panduan Owner](#4-panduan-owner)
5. [Tutup Buku Harian](#5-tutup-buku-harian)
6. [Pertanyaan Umum](#6-pertanyaan-umum)
7. [Keamanan dan Perawatan](#7-keamanan-dan-perawatan)

## 1. Masuk dan Keluar

1. Buka alamat aplikasi.
2. Isi **Username** dan **Password**, lalu tekan **Masuk**.
3. Setelah masuk, aplikasi otomatis membuka halaman sesuai peran:
   - Owner → **Master Menu**
   - Kasir → **Kasir (POS)**
4. Untuk keluar, tekan tombol keluar di kanan atas. Selalu keluar setelah
   memakai perangkat bersama.

Akun awal dari seed:

| Peran | Username | Password |
| :--- | :--- | :--- |
| Owner | `datoek` | `datoek123` |
| Kasir | `rina` | `datoek123` |

> Ganti password bawaan sebelum aplikasi dipakai di produksi. Password akun
> kasir dapat diubah lewat menu **Akun Kasir** (isi **Password Baru** saat
> mengubah akun). Password owner diatur lewat `SEED_OWNER_PASSWORD` saat
> instalasi/seed.

## 2. Hak Akses

| Fitur | Owner | Kasir |
| :--- | :---: | :---: |
| Master Menu (tambah/ubah/nonaktifkan/hapus) | ✅ | — |
| Akun Kasir (tambah/ubah/nonaktifkan) | ✅ | — |
| Kasir / POS dan pembayaran | — | ✅ |
| Riwayat transaksi | ✅ | ✅ |
| Catatan Stok — membuat catatan | — | ✅ |
| Catatan Stok — menandai sudah dibeli | ✅ | — |
| Laporan penjualan dan cetak laporan | ✅ | — |

Jika kasir membuka halaman owner, aplikasi menolak akses. Sebaliknya, owner tidak
dapat membuat transaksi baru.

## 3. Panduan Kasir

### 3.1 Membuat Transaksi

1. Buka menu **Kasir**.
2. Pilih menu dengan menekan kartu menu. Menu yang nonaktif tidak akan muncul.
3. Atur jumlah porsi di panel pesanan:
   - Tekan `+` / `−` pada item, atau
   - Gunakan tombol hapus untuk membuang item dari keranjang.
4. Periksa total pesanan, lalu tekan **Bayar**.
5. Pilih metode pembayaran:
   - **Tunai** — masukkan **Uang Diterima**. Tombol **Uang Pas** mengisi sesuai
     total. Pembayaran hanya dapat disimpan jika uang diterima ≥ total.
     Kembalian dihitung otomatis.
   - **QRIS** — tunjukkan QRIS toko, pastikan dana sudah masuk, lalu centang
     **Konfirmasi Pembayaran Diterima**. QRIS masih diverifikasi manual; aplikasi
     tidak terhubung ke payment gateway.
6. Tekan tombol simpan pembayaran. Setelah berhasil, muncul ringkasan transaksi.
7. Tekan **Cetak Struk** untuk mencetak struk 58 mm lewat dialog print browser.
8. Tutup ringkasan untuk memulai transaksi berikutnya.

Catatan:

- Harga, nama menu, subtotal, dan total dihitung ulang di server. Perubahan harga
  di master menu tidak mengubah transaksi lama.
- Jika tombol simpan terasa lambat, tunggu hingga selesai; jangan menekan
  berulang kali.
- Nomor transaksi berformat `TRX-YYMMDD-XXXX` dan dibuat otomatis.

### 3.2 Melihat Riwayat

1. Buka menu **Riwayat**.
2. Gunakan filter tanggal atau kolom pencarian untuk menemukan transaksi.
3. Tekan transaksi untuk melihat detail item, metode bayar, uang diterima, dan
   kembalian.
4. Struk dapat dicetak ulang dari detail transaksi.

### 3.3 Mencatat Stok Menipis

1. Buka menu **Stok**.
2. Isi **Nama Bahan**, misalnya `Gula pasir`.
3. Isi **Keterangan (opsional)** atau pilih salah satu chip cepat:
   **Tinggal sedikit**, **Hampir habis**, **Habis**, **Perlu restock**.
4. Tekan **Catat Bahan**.
5. Catatan langsung masuk ke daftar **Perlu dibeli** dengan status awal
   `perlu_dibeli`. Owner akan melihatnya di halaman yang sama.

Kasir tidak dapat mengubah status pembelian; status hanya dapat divalidasi owner.

## 4. Panduan Owner

### 4.1 Master Menu

1. Buka **Master Menu**.
2. Tekan **Tambah Menu** untuk membuat menu baru: nama, kategori, harga, dan
   deskripsi (opsional).
3. Tekan ikon **pensil** untuk memperbarui nama, kategori, harga, atau foto menu.
4. Gunakan toggle **Tersedia** untuk menonaktifkan menu sementara. Menu nonaktif
   tidak tampil di POS, tetapi datanya tetap ada dan bisa diaktifkan kembali.
5. Tekan ikon **tempat sampah** untuk menghapus menu dari daftar. Konfirmasi
   terlebih dahulu. Menu yang dihapus tidak tampil lagi di master menu maupun
   POS.

> Menghapus menu **tidak menghilangkan riwayat transaksi**. Detail transaksi
> menyimpan snapshot nama dan harga saat transaksi terjadi, sehingga struk,
> riwayat, dan laporan lama tetap utuh. Gunakan **nonaktifkan** jika menu hanya
> ingin disembunyikan sementara.

Kategori yang tersedia: **Kopi**, **Non-Kopi**, **Makanan**, **Snack**.

### 4.2 Akun Kasir

1. Buka **Akun Kasir**.
2. Tambahkan akun dengan nama, username, dan password.
3. Ubah data atau nonaktifkan akun yang tidak lagi bertugas.
4. Akun nonaktif tidak dapat login, tetapi transaksi lamanya tetap tersimpan.

### 4.3 Memvalidasi Catatan Stok

1. Buka **Stok**.
2. Panel **Daftar belanja** menampilkan jumlah bahan yang perlu dan sudah dibeli.
3. Tinjau item pada daftar **Perlu dibeli**.
4. Setelah bahan benar-benar dibeli, tekan **Tandai Sudah Dibeli**.
5. Konfirmasi pada dialog. Item berpindah ke daftar **Sudah dibeli** dan
   menyimpan nama owner yang memvalidasi beserta waktunya.

Catatan lama tidak dihapus, sehingga dapat menjadi riwayat belanja.

### 4.4 Laporan Penjualan

1. Buka **Laporan Penjualan**.
2. Pilih periode:
   - **Hari Ini**
   - **7 Hari** (hari ini dan 6 hari sebelumnya)
   - **Bulan Ini** (tanggal 1 sampai hari ini)
   - **Rentang kustom** dengan mengubah tanggal mulai/akhir
3. Ringkasan menampilkan:
   - **Total Omzet** — jumlah seluruh transaksi pada periode.
   - **Penerimaan Tunai** — total dan jumlah transaksi tunai.
   - **Penerimaan QRIS** — total dan jumlah transaksi QRIS.
   - **Jumlah Transaksi** dan rata-rata omzet per transaksi.
4. **Rekap Harian** menampilkan transaksi, tunai, QRIS, dan total per hari.
5. **Rekap Kasir** menampilkan kontribusi setiap kasir.
6. **Menu Terlaris** menampilkan lima menu dengan porsi terjual terbanyak.
7. **Ringkasan Tutup Buku** menyiapkan angka uang laci (Tunai), masuk rekening
   (QRIS), dan total omzet.
8. Tekan **Cetak Laporan** untuk membuka dialog print browser. Hanya area
   laporan yang tercetak; sidebar, tombol, dan info di luar laporan disembunyikan.

Ketentuan laporan:

- Batas tanggal mengikuti hari kalender **WIB**, bukan zona waktu browser.
- Rentang maksimal 366 hari.
- Tanggal awal tidak boleh melewati tanggal akhir.
- Laporan dihitung langsung dari data transaksi, bukan dari daftar riwayat di
  layar, sehingga tetap lengkap meskipun riwayat menampilkan banyak data.

## 5. Tutup Buku Harian

Belum ada tabel shift terpisah. **Tutup buku** dilakukan dengan membaca laporan
pada rentang tanggal yang sesuai (biasanya **Hari Ini**), lalu mencocokkan angka
dengan kondisi fisik.

Langkah yang disarankan:

1. Pastikan semua transaksi shift sudah tersimpan dan tidak ada pesanan tertunda.
2. Buka **Laporan Penjualan** → pilih **Hari Ini** (atau rentang shift).
3. Catat **Penerimaan Tunai**. Hitung uang fisik di laci. Selisih harus `0`.
4. Catat **Penerimaan QRIS**. Cocokkan dengan mutasi rekening/riwayat QRIS.
5. Periksa **Jumlah Transaksi** dan **Rekap Kasir** bila ada selisih.
6. Tekan **Cetak Laporan**, tandatangani, dan simpan sebagai bukti tutup buku.
7. Jika ada transaksi yang salah, jangan menghapus data langsung dari database.
   Catat temuan dan koordinasikan dengan owner/admin teknis.

> Aplikasi tidak menyimpan status "shift sudah ditutup". Rekap tutup buku adalah
> laporan yang dihitung dari transaksi pada rentang tanggal.

## 6. Pertanyaan Umum

**Tidak bisa login.**
Pastikan username dan password benar, akun kasir masih aktif, dan perangkat
terhubung internet. Jika sesi berakhir, aplikasi mengarahkan kembali ke halaman
login.

**Menu tidak muncul di POS.**
Menu mungkin nonaktif. Owner dapat mengaktifkannya kembali lewat **Master Menu**.

**Apakah menghapus menu menghilangkan riwayat transaksi?**
Tidak. Riwayat memakai snapshot nama dan harga saat transaksi dibuat, jadi struk
dan laporan lama tetap utuh meskipun menu sudah dihapus.

**Tombol bayar tidak aktif.**
Untuk tunai, uang diterima harus ≥ total. Untuk QRIS, centang konfirmasi manual
terlebih dahulu.

**Laporan kosong padahal ada transaksi.**
Periksa rentang tanggal. Transaksi setelah pukul 00.00 WIB masuk ke tanggal
berikutnya menurut WIB. Coba pilih **Hari Ini** atau perluas rentang tanggal.

**Cetak laporan/struk kosong atau terpotong.**
Gunakan Chrome/Edge, pilih printer yang benar, dan jangan menutup dialog terlalu
cepat. Pada dialog print, aktifkan opsi warna/background bila ingin grafik dan
warna ikut tercetak. Untuk struk, gunakan ukuran kertas 58 mm.

**Halaman terasa lambat saat pertama dibuka.**
Koneksi database memakai pooler Supabase. Permintaan pertama setelah idle bisa
lebih lambat; permintaan berikutnya biasanya lebih cepat.

**Muncul pesan "Anda tidak memiliki akses".**
Halaman tersebut memang hanya untuk peran lain. Keluar lalu masuk dengan akun
yang sesuai.

## 7. Keamanan dan Perawatan

- Ganti password bawaan (`datoek123`) sebelum produksi.
- Jangan membagikan `DATABASE_URL`, `DIRECT_URL`, atau `AUTH_SECRET`.
- Selalu keluar dari akun setelah selesai, terutama di perangkat bersama.
- Gunakan HTTPS (domain Vercel) agar cookie sesi aman terkirim.
- Lakukan backup database Supabase secara berkala.
- Periksa laporan tutup buku setiap hari agar selisih cepat diketahui.
- Simpan struk/laporan cetak sesuai kebutuhan pembukuan.

Untuk prosedur deploy, pengujian, dan catatan teknis, lihat
[`README.md`](../README.md) dan [`HASIL_PENGUJIAN.md`](./HASIL_PENGUJIAN.md).
