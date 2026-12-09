# SPRINT PLANNING
**Sistem Informasi Manajemen Kasir dan Inventaris Warkop Datoek Berbasis Web**

* **Nomor Dokumen:** SP-001 (Berdasarkan SKPL-001 Revisi 1)
* **Penyusun:** Chayo Qalbi Yuhak (2411082033)
* **Program Studi:** D4 Teknologi Rekayasa Perangkat Lunak (TRPL 3D) – Politeknik Negeri Padang
* **Mitra Proyek:** Warkop Datoek (Jl. Kampuang Lalang, Kec. Kuranji, Kota Padang)
* **Narasumber:** Fernando (Owner) & Dwina Mutiara (Manajer/Akuntan)
* **Tech Stack:** Next.js (React), PostgreSQL (Supabase / Neon), Tailwind CSS, Vercel

---

## 1. Tujuan & Ruang Lingkup Sprint

Berdasarkan dokumen **SKPL-001** dan **Dokumen Problem & Kebutuhan Mitra**, pengembangan sistem difokuskan untuk mempercepat pencatatan pesanan kasir/barista, merapikan pencatatan penjualan, memisahkan pendapatan **Cash** dan **QRIS**, serta membantu pencatatan kebutuhan pembelian bahan baku secara terstruktur guna mengatasi *human error* akibat kelelahan barista saat *closing* shift malam (operasional pukul 14.00–02.00 WIB).

### Batasan Teknis & Aturan Sistem (Scope Constraints)
* **Role Pengguna:** Hanya dua peran utama, yaitu `owner` dan `kasir` (barista merangkap kasir).
* **Manajemen Stok Bahan Baku:** Pencatatan stok dilakukan manual menggunakan daftar/checklist dengan status `perlu_dibeli` dan `sudah_dibeli`. Sistem **tidak** melakukan pengurangan stok otomatis berdasarkan resep.
* **Pembayaran QRIS:** Sistem **tidak** terintegrasi dengan *payment gateway*. Validasi pembayaran QRIS dilakukan secara manual oleh Kasir melalui bukti pada perangkat pelanggan.
* **Integritas Data & Soft Delete:** Akun Kasir dan Menu yang dinonaktifkan menggunakan status `is_active = false` (tidak dihapus permanen) agar riwayat transaksi lama tetap utuh. Harga pada `detail_transaksi` disimpan sebagai *snapshot* `harga_satuan` saat transaksi terjadi.

---

## 2. Daftar Entitas Basis Data (Database Backlog Reference)

Seluruh *sprint* implementasi mengacu pada 5 entitas utama di **PostgreSQL**:
1. **`users`**: `id`, `nama`, `username`, `password_hash`, `role` (`owner` / `kasir`), `is_active`, `created_at`, `updated_at`.
2. **`menu`**: `id`, `nama_menu`, `kategori`, `harga` (`NUMERIC(12,2)`), `is_active`, `created_at`, `updated_at`.
3. **`transaksi`**: `id`, `user_id` (FK), `tanggal_transaksi`, `total_harga`, `metode_pembayaran` (`cash` / `qris`), `jumlah_bayar`, `kembalian`, `created_at`.
4. **`detail_transaksi`**: `id`, `transaksi_id` (FK), `menu_id` (FK), `nama_menu_snapshot`, `harga_satuan`, `kuantitas`, `subtotal`.
5. **`stok_bahan_baku`**: `id`, `nama_bahan`, `status_pembelian` (`perlu_dibeli` / `sudah_dibeli`), `dicatat_oleh` (FK), `divalidasi_oleh` (FK), `catatan`, `created_at`, `updated_at`.

---

## 3. Rencana Tahapan & Pembagian Sprint

Berdasarkan jadwal pengerjaan proyek (**Pertemuan 1 hingga Pertemuan 18**), rencana pelaksanaan dibagi ke dalam fase analisis/perancangan dan **3 Sprint Implementasi & Pengujian**:

### Fase Pra-Sprint: Analisis, Perencanaan & Perancangan (Pertemuan 1–8)
*Status: Selesai (S) berdasarkan Report Project per 18–19 Oktober 2026.*
* **Pertemuan 1–2 (Analisis Kebutuhan):** Wawancara narasumber (Fernando & Dwina Mutiara), identifikasi masalah pencatatan nota kertas & selisih tutup buku shift malam, penyusunan SKPL-001.
* **Pertemuan 3–6 (Perencanaan & UI/UX):** Penyusunan *backlog*, prioritas fitur, wireframe antarmuka (Halaman Login, POS Kasir, Dashboard Owner), serta pemodelan Use Case Diagram (8 Use Case) dan ERD PostgreSQL.
* **Pertemuan 7–8 (Perancangan Sistem & Revisi):** Penyusunan Activity Diagram, Class Diagram, Sequence Diagram pola *Boundary-Control-Entity* (SD01–SD05), BPMN 2.0, dan revisi konsistensi dokumen SKPL.

---

### Sprint 1: Fondasi Sistem, Autentikasi & Manajemen Data Master
* **Target Waktu:** Pertemuan 10 (Minggu ke-10)
* **Sprint Goal:** Membangun fondasi proyek Next.js dan PostgreSQL, mengamankan akses pengguna berdasarkan peran (`owner` & `kasir`), serta menyelesaikan fitur pengelolaan master menu dan akun kasir.

| ID Backlog | Modul / Use Case | Kode SKPL | Deskripsi Task & Kriteria Penerimaan (*Acceptance Criteria*) |
| :--- | :--- | :--- | :--- |
| **SP1-01** | Setup Proyek & Database | NFR-08, NFR-09 | Inisialisasi proyek Next.js (React) + Tailwind CSS, setup database PostgreSQL (Supabase/Neon), konfigurasi environment variables aman di sisi server/API, serta migrasi 5 tabel utama. |
| **SP1-02** | Autentikasi & Otorisasi | FR-01, FR-02, FR-03, NFR-06, NFR-07 | Implementasi halaman login & logout. Password disimpan menggunakan *hash*. Sistem memvalidasi kredensial, menolak login jika `is_active = false`, dan membatasi akses route/API berdasarkan role (`owner` vs `kasir`). |
| **SP1-03** | Manajemen Menu (CRUD & Soft Delete) | FR-04, FR-05, FR-06, FR-07, NFR-11 | Halaman kelola menu untuk **Owner**: melihat daftar menu, menambah/mengubah `nama_menu`, `kategori`, dan `harga` (validasi tidak negatif), serta mengaktifkan/menonaktifkan menu (`is_active`). |
| **SP1-04** | Manajemen Akun Kasir | FR-27, FR-28, FR-29, FR-30 | Halaman kelola akun untuk **Owner**: membuat akun baru, memperbarui data kasir, dan menonaktifkan akun (`is_active = false`) tanpa menghapus riwayat transaksi milik akun tersebut. |

---

### Sprint 2: Inti Operasional POS, Pembayaran (Cash/QRIS) & Struk
* **Target Waktu:** Pertemuan 11–12 (Minggu ke-11 s.d. 12)
* **Sprint Goal:** Menyelesaikan fitur utama transaksi Point of Sale (POS) yang cepat, akurat dalam kalkulasi otomatis, mendukung pembayaran Cash maupun QRIS, serta menghasilkan struk dan riwayat transaksi.

| ID Backlog | Modul / Use Case | Kode SKPL | Deskripsi Task & Kriteria Penerimaan (*Acceptance Criteria*) |
| :--- | :--- | :--- | :--- |
| **SP2-01** | Antarmuka POS & Keranjang Pesanan | FR-08, FR-09, NFR-02 | Halaman POS responsif untuk **Kasir**: menampilkan hanya menu dengan `is_active = true`, pemilihan item, pengaturan kuantitas (validasi `kuantitas > 0`), serta perhitungan *subtotal* dan *total_harga* secara instan dan akurat. |
| **SP2-02** | Pemrosesan Pembayaran Cash & QRIS | FR-10, FR-11, FR-12 | Implementasi pilihan `metode_pembayaran`:<br>• **Cash:** Input `jumlah_bayar`, hitung `kembalian` otomatis, validasi `jumlah_bayar >= total_harga`.<br>• **QRIS:** Menampilkan pengingat bagi kasir untuk mengecek bukti transfer di perangkat pelanggan sebelum menyimpan transaksi. |
| **SP2-03** | Penyimpanan Transaksi Atomik | FR-13, FR-14, NFR-05, NFR-10 | Menyimpan header ke tabel `transaksi` (terkait `user_id` kasir dan `tanggal_transaksi`) beserta rincian item ke `detail_transaksi` (menyimpan `nama_menu_snapshot` & `harga_satuan` saat itu) dalam satu transaksi database konsisten. |
| **SP2-04** | Cetak Struk & Riwayat Transaksi | FR-15, FR-16, FR-17, FR-18 | Tampilan cetak struk (via *browser print*) memuat ID transaksi, waktu, nama kasir, rincian item, total, metode bayar, dan kembalian. Halaman riwayat transaksi dilengkapi tampilan detail item per nota. |

---

### Sprint 3: Catatan Bahan Baku, Laporan Tutup Buku, Pengujian & Deployment
* **Target Waktu:** Pertemuan 13–18 (Minggu ke-13 s.d. 18)
* **Sprint Goal:** Menyelesaikan fitur pencatatan stok bahan baku menipis, laporan penjualan terpisah (Cash vs QRIS) untuk mempermudah tutup buku, pengujian menyeluruh, *deployment*, dan dokumentasi akhir.

| ID Backlog | Modul / Use Case | Kode SKPL | Deskripsi Task & Kriteria Penerimaan (*Acceptance Criteria*) |
| :--- | :--- | :--- | :--- |
| **SP3-01** | Catatan Stok Bahan Baku | FR-23, FR-24, FR-25, FR-26 | Halaman inventaris sederhana: **Kasir** dapat mencatat bahan yang hampir habis dengan status default `perlu_dibeli` serta catatan tambahan. **Owner** dapat meninjau daftar dan memvalidasi status menjadi `sudah_dibeli`. |
| **SP3-02** | Laporan Penjualan & Tutup Buku | FR-19, FR-20, FR-21, FR-22 | Halaman laporan untuk **Owner** (dan rekap tutup shift): filter berdasarkan periode tanggal, menampilkan jumlah transaksi, total omzet, serta pemisahan total penerimaan **Cash** dan **QRIS**, dilengkapi fitur cetak laporan. |
| **SP3-03** | Pengujian Fungsional & Nonfungsional | NFR-01 s.d. NFR-13 | Pengujian validasi input negatif/kosong, kecepatan muat halaman (`<= 3 detik`), waktu simpan transaksi (`<= 5 detik`), isolasi hak akses API antar role, dan perbaikan *bug*. |
| **SP3-04** | Evaluasi Usability & Deployment | Target Pertemuan 13–18 | Simulasi penggunaan langsung bersama mitra Warkop Datoek (evaluasi kemudahan tutup buku shift malam), *deployment* aplikasi ke **Vercel** dan database ke **Supabase/Neon**. |
| **SP3-05** | Dokumentasi Pengguna & Laporan Akhir | Bagian 2.6 SKPL | Penyusunan panduan penggunaan sistem (login, POS, verifikasi QRIS manual, cetak struk, kelola menu/akun, validasi bahan baku, cetak laporan) serta finalisasi laporan proyek. |

---

## 4. Definition of Done (DoD)
Setiap item dalam *Sprint* dinyatakan selesai apabila memenuhi kriteria berikut:
1. Kode terintegrasi rapi di repositori Git dan bebas dari *error* kompilasi Next.js.
2. Seluruh aturan integritas data pada **SKPL Bab 5.2** terpenuhi (tipe desimal untuk uang, *snapshot* harga transaksi terjaga, dan mekanisme *soft delete* berfungsi tanpa merusak data historis).
3. Hak akses server/API tervalidasi dengan benar sesuai peran `owner` dan `kasir`.
4. Fitur telah diuji coba sesuai skenario alur normal dan alur alternatif pada **SKPL Bab 3.2 (Kebutuhan Perilaku)**.