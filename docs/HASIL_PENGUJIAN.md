# Hasil Pengujian Sprint 3 — Warkop Datoek

Tanggal pengujian: **10 Desember 2026**

## 1. Lingkup

Sprint 3 mencakup:

- **SP3-01** Catatan stok bahan baku (kasir mencatat, owner memvalidasi).
- **SP3-02** Laporan penjualan dan rekap tutup buku (owner).
- **SP3-03** Pengujian fungsional dan nonfungsional.
- **SP3-04** Kesiapan deploy dan usability.
- **SP3-05** Dokumentasi pengguna.

## 2. Lingkungan Pengujian

| Komponen | Keterangan |
| :--- | :--- |
| Sistem operasi | Windows 11 |
| Node.js | v22.22.0 |
| Framework | Next.js 14.2.35 (App Router) |
| ORM | Prisma 6.19.0 |
| Database | PostgreSQL Supabase (transaction + session pooler) |
| Browser | Chromium via browser automation |
| Server | `npm run dev` di `http://localhost:3000` |
| Akun uji | `datoek` (owner), `rina` (kasir) |

## 3. Pengujian Fungsional

### 3.1 Catatan Stok (SP3-01)

| ID | Skenario | Hasil yang Diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| ST-01 | Kasir membuka `/stok` | Form catat bahan tampil | ✅ Lulus |
| ST-02 | Kasir menyimpan bahan + keterangan | Catatan tersimpan, status `perlu_dibeli` | ✅ Lulus |
| ST-03 | Kasir memakai chip keterangan | Teks keterangan terisi otomatis | ✅ Lulus |
| ST-04 | Kasir mengirim nama bahan kosong | Ditolak `400`, pesan jelas | ✅ Lulus |
| ST-05 | Owner membuka `/stok` | Daftar belanja dan tombol validasi tampil | ✅ Lulus |
| ST-06 | Owner menandai sudah dibeli | Status `sudah_dibeli`, validator dan waktu tersimpan | ✅ Lulus |
| ST-07 | Owner memvalidasi ulang item yang sama | Tidak membuat duplikasi, data tetap valid | ✅ Lulus |
| ST-10 | Dua kali `PATCH` pada item yang sudah dibeli | Respons tetap `200` dengan data yang sama | ✅ Lulus |
| ST-08 | Item pindah ke daftar sudah dibeli | Daftar perlu dibeli berkurang | ✅ Lulus |
| ST-09 | Halaman dikosongkan setelah data uji dihapus | Empty state tampil, tanpa error | ✅ Lulus |

Bukti API:

```text
POST kasir  => status=perlu_dibeli, dicatatOleh=Rina Wulandari
POST kosong => HTTP 400 "Nama bahan wajib diisi."
PATCH owner => status=sudah_dibeli, validator=Pak Datoek
PATCH invalid => HTTP 400 "Status stok tidak valid."
```

### 3.2 Laporan Penjualan (SP3-02)

| ID | Skenario | Hasil yang Diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| LP-01 | Owner membuka `/laporan` | Ringkasan, rekap, dan tombol cetak tampil | ✅ Lulus |
| LP-02 | Preset **Hari Ini** | Tanggal mulai = akhir = hari ini | ✅ Lulus |
| LP-03 | Preset **7 Hari** | Rentang 7 hari, tabel berisi 7 baris | ✅ Lulus |
| LP-04 | Preset **Bulan Ini** | Tanggal 1 s.d. hari ini, baris sesuai jumlah hari | ✅ Lulus |
| LP-05 | Rentang tanggal kustom `2026-12-05` s.d. `2026-12-08` | Laporan dimuat ulang, tabel berisi 4 hari | ✅ Lulus |
| LP-06 | Total omzet | Sama dengan jumlah seluruh transaksi periode | ✅ Lulus |
| LP-07 | Pemisahan Tunai dan QRIS | Total dan jumlah transaksi terpisah benar | ✅ Lulus |
| LP-08 | Rekap harian | Transaksi, tunai, QRIS, total per hari benar | ✅ Lulus |
| LP-09 | Rekap kasir | Kontribusi kasir dan pembagian metode benar | ✅ Lulus |
| LP-10 | Menu terlaris | Maksimal 5 menu, urut kuantitas | ✅ Lulus |
| LP-11 | Ringkasan tutup buku | Uang laci, masuk rekening, total omzet tampil | ✅ Lulus |
| LP-12 | Cetak laporan | `window.print()` terpanggil, hanya area laporan tercetak | ✅ Lulus |

Bukti API saat pengujian (4 transaksi uji):

```text
omzet=116000 transaksi=4
cash=45000 (2 transaksi) qris=71000 (2 transaksi)
hari=1 kasir=1 topMenu=5
```

Angka tersebut adalah data uji, bukan data produksi. Setelah pengujian seluruh
data uji dihapus (lihat bagian 6).

### 3.3 Hak Akses dan Validasi

| ID | Skenario | Hasil yang Diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| AC-01 | Kasir `PATCH /api/stok/:id` | Ditolak `403` | ✅ Lulus |
| AC-02 | Owner `POST /api/stok` | Ditolak `403` | ✅ Lulus |
| AC-03 | Kasir `GET /api/laporan` | Ditolak `403` | ✅ Lulus |
| AC-04 | Kasir membuka `/laporan` | Dialihkan/ditolak middleware | ✅ Lulus |
| AC-05 | Tanggal laporan tidak valid (`2026-02-30`) | Ditolak `400` | ✅ Lulus |
| AC-06 | Tanggal awal > tanggal akhir | Ditolak `400` | ✅ Lulus |
| AC-07 | Rentang > 366 hari | Ditolak `400` | ✅ Lulus |
| AC-08 | Status stok selain `sudah_dibeli` | Ditolak `400` | ✅ Lulus |
| AC-09 | Akses API tanpa sesi | Ditolak `401` | ✅ Lulus |

### 3.4 Aksi Hapus Menu (Pembaruan)

| ID | Skenario | Hasil yang Diharapkan | Hasil |
| :--- | :--- | :--- | :--- |
| MD-01 | Owner menekan ikon hapus pada daftar menu | Dialog konfirmasi tampil | ✅ Lulus |
| MD-02 | Owner mengonfirmasi hapus | Menu hilang dari daftar dan POS | ✅ Lulus |
| MD-03 | Menu yang sudah dipakai transaksi dihapus | Riwayat transaksi tetap ada dengan snapshot nama/harga | ✅ Lulus |
| MD-04 | `menu_id` pada detail transaksi lama | Menjadi `NULL`, tidak memutus riwayat | ✅ Lulus |
| MD-05 | Kasir `DELETE /api/menu/:id` | Ditolak `403` | ✅ Lulus |
| MD-06 | Tanpa sesi `DELETE /api/menu/:id` | Ditolak `401` | ✅ Lulus |
| MD-07 | ID menu tidak valid / tidak ditemukan | Ditolak `400` / `404` | ✅ Lulus |
| MD-08 | Fitur lama tetap tersedia | Edit, toggle **Tersedia**, dan nonaktifkan tetap berjalan | ✅ Lulus |

Perubahan skema: migrasi `20261210000002_menu_delete_set_null` membuat
`detail_transaksi.menu_id` nullable dan relasi menu memakai `ON DELETE SET NULL`.
Data uji transaksi untuk skenario ini sudah dihapus; transaksi pengguna lain tidak
disentuh.

## 4. Pengujian Nonfungsional

| Aspek | Metode | Hasil |
| :--- | :--- | :--- |
| Type safety | `npx tsc --noEmit` | ✅ Tidak ada error |
| Lint | `npm run lint` | ✅ Tidak ada warning/error |
| Build produksi | `npm run build` | ✅ Berhasil, seluruh route ter-generate |
| Console browser | Pantau console saat uji stok & laporan | ✅ Tidak ada error |
| Performa API | Ukur waktu respons laporan | ✅ ± 2 detik pada Supabase pooler dari jaringan uji |
| Performa simpan transaksi | Ukur `POST /api/transaksi` | ✅ ± 2,5 detik (termasuk latensi jaringan) |
| Cetak | Periksa aturan `@media print` dan pemanggilan `window.print` | ✅ Area laporan terisolasi, tombol/sidebar disembunyikan |
| Usability | Alur kasir dan owner diuji langsung di browser | ✅ Dialog konfirmasi, toast, loading, dan empty state berjalan |
| Responsif | Layout memakai grid/flex Tailwind dan breakpoint yang sama dengan Sprint 1–2 | ✅ Struktur tidak overflow pada viewport desktop uji |

Kesesuaian dengan target NFR Sprint 3:

| Target | Hasil |
| :--- | :--- |
| Halaman termuat ≤ 3 detik | ± 2–3 detik pada dev + Supabase pooler |
| Simpan transaksi ≤ 5 detik | ± 2,5 detik |
| Isolasi hak akses API | `401` tanpa sesi, `403` untuk peran yang salah |
| Validasi input kosong/negatif | Ditolak dengan pesan yang jelas |

Catatan performa: angka di atas diukur dari lingkungan pengembangan dengan
koneksi internet ke Supabase, bukan benchmark produksi. Permintaan pertama
setelah idle dapat lebih lambat karena connection pooler.

## 5. Kendala dan Perbaikan

| Temuan | Dampak | Tindakan |
| :--- | :--- | :--- |
| Modal pembayaran sempat tetap tampil setelah transaksi berhasil | Kasir harus menutup manual / state tidak sinkron | `AnimatePresence` diberi `key="modal"` pada `src/components/ui/Modal.tsx`; diuji ulang dan modal menutup normal |
| Query laporan bisa terasa lambat saat pertama dibuka | Indikator loading perlu jelas | Skeleton dan debounce 200 ms ditambahkan pada halaman laporan |
| `SegmentedControl` tidak mendukung nilai tanpa pilihan aktif | Periode kustom tidak bisa ditampilkan | Tipe nilai diubah menjadi `T | null`; preset kustom menonaktifkan seluruh segmen |
| Build gagal `EPERM query_engine-windows.dll.node` saat dev server aktif | Build tidak dapat dijalankan | Hentikan dev server sebelum `npm run build` (sudah didokumentasikan di README) |
| Ikon mata ganda pada input password di Microsoft Edge | Membingungkan karena ada dua tombol reveal | Tombol reveal bawaan Edge disembunyikan lewat `::-ms-reveal`; tombol mata aplikasi tetap dipakai |

## 6. Pembersihan Data Uji

Setelah pengujian, data uji dihapus dari database:

| Tabel | Jumlah dihapus |
| :--- | ---: |
| `detail_transaksi` | 7 |
| `transaksi` | 4 |
| `stok_bahan_baku` | 4 |

Kondisi akhir database pengembangan:

```text
menu = 9
users = 2
transaksi = 0
detail_transaksi = 0
stok_bahan_baku = 0
```

Master menu dan akun seed **tidak** dihapus.

## 7. Keterbatasan dan Rekomendasi

1. **Belum ada automated test.** Pengujian Sprint 3 dilakukan manual lewat API
   dan browser. Disarankan menambah unit/integration test untuk validasi tanggal,
   agregasi laporan, dan guard peran.
2. **QRIS masih manual.** Tidak ada payment gateway; kasir tetap harus memastikan
   dana masuk sebelum menekan konfirmasi.
3. **Tutup buku tidak menyimpan sesi shift.** Rekap dihitung dari rentang tanggal.
   Jika operasional membutuhkan audit shift per kasir, perlu tabel shift baru.
4. **Password seed harus diganti** sebelum produksi.
5. **Database password Supabase** yang pernah dibagikan di chat sebaiknya
   dirotasi sebelum go-live.
6. **Uji perangkat fisik** (printer 58 mm dan ponsel kasir) disarankan sebelum
   operasional penuh.

## 8. Kesimpulan

Seluruh kebutuhan fungsional Sprint 3 terpenuhi: catatan stok dengan alur
kasir → owner, laporan penjualan dengan filter periode WIB, pemisahan Tunai/QRIS,
rekap harian/kasir, menu terlaris, ringkasan tutup buku, dan cetak laporan.
Pemeriksaan tipe, lint, dan build produksi lulus. Sprint 3 dinyatakan **lulus
pengujian fungsional** dengan catatan keterbatasan di bagian 7.
