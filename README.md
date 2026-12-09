# Warkop Datoek — Sistem Informasi Manajemen Kasir & Inventaris

Aplikasi web untuk membantu operasional Warkop Datoek: autentikasi berbasis peran
(`owner` / `kasir`), pengelolaan master menu, akun kasir, POS, riwayat transaksi,
catatan stok bahan baku, serta laporan penjualan dan tutup buku.

Dokumen perencanaan: [`sprint_planning_warkop_datoek.md`](./sprint_planning_warkop_datoek.md)

Panduan penggunaan: [`docs/PANDUAN_PENGGUNAAN.md`](./docs/PANDUAN_PENGGUNAAN.md)
· Hasil pengujian: [`docs/HASIL_PENGUJIAN.md`](./docs/HASIL_PENGUJIAN.md)

## Fitur Saat Ini

- **Owner** — master menu (tambah/ubah/nonaktifkan/hapus), akun kasir
  (tambah/ubah/nonaktifkan), riwayat transaksi, validasi catatan stok, dan
  laporan penjualan per periode (Tunai vs QRIS, rekap harian, rekap kasir,
  menu terlaris, cetak laporan).
- **Kasir** — POS: pilih menu, atur kuantitas, bayar tunai/QRIS, cetak struk,
  lihat riwayat transaksi, dan catat bahan baku yang menipis.
- Harga dan total transaksi dihitung ulang di server lalu disimpan sebagai
  snapshot (`nama_menu_snapshot`, `harga_satuan`), sehingga perubahan master menu
  tidak mengubah riwayat lama.
- QRIS diverifikasi manual oleh kasir (belum memakai payment gateway).
- Laporan penjualan memakai rentang tanggal WIB dan dapat dicetak lewat browser.

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- PostgreSQL (Supabase / Neon) + Prisma ORM
- Tailwind CSS (token visual dari folder `Referensi - Design`)
- JWT HttpOnly cookie (`jose`) + `bcryptjs`

## Menjalankan Proyek

1. Install dependency:

   ```bash
   npm install
   ```

2. Salin environment dan isi nilainya:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL` — connection string PostgreSQL untuk runtime.
   - `DIRECT_URL` — connection string langsung / session pooler untuk migrasi & seed.
   - `AUTH_SECRET` — minimal 32 karakter acak:

     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```

3. Jalankan migrasi 5 tabel + seed data awal:

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

   Untuk pengembangan yang sering mengubah skema:

   ```bash
   npm run db:migrate
   ```

4. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

   Buka http://localhost:3000

## Menghubungkan Supabase

1. Buka project Supabase → tombol **Connect** (kanan atas) → **ORMs** → **Prisma**.
2. Salin dua nilai berikut:
   - `DATABASE_URL` — transaction pooler (port `6543`, ada `?pgbouncer=true`).
   - `DIRECT_URL` — session pooler (port `5432`).
3. Ganti `[YOUR-PASSWORD]` dengan **database password** project (bukan publishable/anon key).
   Jika lupa, reset di **Project Settings → Database → Reset database password**.
4. Tempel ke `.env`, lalu jalankan:

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

5. Untuk pengembangan lokal, koneksi langsung `db.<project-ref>.supabase.co:5432`
   juga bisa dipakai sebagai `DATABASE_URL` dan `DIRECT_URL` (butuh IPv6).

> Publishable key (`sb_publishable_...`) **tidak dipakai** untuk koneksi Prisma.
> Key itu hanya untuk Supabase SDK/Storage/Realtime. Jangan pernah memakai
> `service_role`/secret key di browser.

Migrasi `20261210000001_supabase_rls` mengaktifkan Row Level Security dan mencabut
akses role `anon`/`authenticated` pada lima tabel aplikasi, sehingga data tidak
bisa dibaca lewat PostgREST memakai publishable key. Aplikasi tetap berjalan
karena Prisma terhubung sebagai role `postgres` yang melewati RLS.

## Deploy ke Vercel

1. Push repository ke GitHub, lalu **Import Project** di Vercel.
2. Tambahkan Environment Variables untuk Production (dan Preview):

   | Key | Nilai |
   | :--- | :--- |
   | `DATABASE_URL` | transaction pooler Supabase (port `6543`, `?pgbouncer=true&connection_limit=1`) |
   | `DIRECT_URL` | session pooler Supabase (port `5432`) |
   | `AUTH_SECRET` | string acak minimal 32 karakter |

3. Deploy. Build memakai `prisma generate && next build` (tidak butuh akses DB saat build).
4. Setiap ada perubahan skema, jalankan `npm run db:deploy` dari lokal ke database
   Supabase **sebelum** deploy versi baru.
5. `.env` tidak ikut ter-commit; isi variabel hanya lewat dashboard Vercel.

### Checklist Go-Live

- [ ] `AUTH_SECRET` produksi diisi string acak minimal 32 karakter.
- [ ] `npm run db:deploy` sudah dijalankan ke database produksi.
- [ ] `npm run db:seed` dijalankan dengan `SEED_OWNER_PASSWORD` dan
      `SEED_KASIR_PASSWORD` yang kuat (bukan password bawaan).
- [ ] Login owner dan kasir di domain HTTPS Vercel berhasil.
- [ ] Uji satu transaksi Tunai dan satu transaksi QRIS, lalu cetak struk.
- [ ] Buka `/stok`: kasir dapat mencatat, owner dapat memvalidasi.
- [ ] Buka `/laporan`: angka Tunai/QRIS sesuai transaksi uji, cetak laporan.
- [ ] Password database Supabase sudah dirotasi dan tidak dibagikan di chat.
- [ ] Backup otomatis Supabase aktif.
- [ ] Hentikan pemakaian akun seed default; ganti password lewat menu akun.

Rollback: buka **Deployments** di Vercel, pilih deployment stabil terakhir, lalu
**Promote to Production**. Sprint 3 tidak menambah migrasi baru, sehingga rollback
kode tidak memerlukan perubahan skema.

## Akun Awal (dari seed)

| Peran | Username | Password |
| :--- | :--- | :--- |
| Owner | `datoek` | `datoek123` |
| Kasir | `rina` | `datoek123` |

Password dapat diubah lewat `SEED_OWNER_PASSWORD` / `SEED_KASIR_PASSWORD` sebelum seed.
**Ganti password ini sebelum deploy ke produksi.**

## Skrip

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Generate Prisma Client + build produksi |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Buat/terapkan migrasi (dev) |
| `npm run db:deploy` | Terapkan migrasi (produksi) |
| `npm run db:seed` | Isi data awal |
| `npm run db:studio` | Prisma Studio |

## Struktur Singkat

```text
src/
├─ app/
│  ├─ login/                # Halaman login
│  ├─ (dashboard)/          # Layout + guard sesi
│  │  ├─ master-menu/       # CRUD menu (hapus aman via snapshot)
│  │  ├─ akun-kasir/        # CRUD akun kasir (nonaktifkan)
│  │  ├─ kasir/             # POS + pembayaran + struk
│  │  ├─ riwayat/           # Riwayat & detail transaksi
│  │  ├─ stok/              # Catatan stok bahan baku
│  │  └─ laporan/           # Laporan penjualan & tutup buku
│  └─ api/                  # Route handler auth, menu, users, pos, transaksi, stok, laporan
├─ components/
│  ├─ ui/                   # Button, Modal, input, dsb.
│  ├─ menu/ user/ layout/   # Sprint 1
│  ├─ pos/                  # POS, keranjang, pembayaran, struk
│  ├─ transactions/         # Tabel & detail riwayat
│  ├─ stock/                # Form & daftar catatan stok
│  └─ reports/              # Ringkasan, rekap harian/kasir, menu terlaris
├─ hooks/usePosCart.ts      # State keranjang POS
├─ lib/                     # Prisma, session, guard, validasi, serializer
└─ middleware.ts            # Proteksi route & API per peran
docs/
├─ PANDUAN_PENGGUNAAN.md    # Panduan operasional owner & kasir
└─ HASIL_PENGUJIAN.md       # Catatan pengujian Sprint 3
prisma/
├─ schema.prisma            # 5 entitas utama
├─ migrations/              # SQL migrasi + RLS Supabase
└─ seed.ts                  # Data awal
```

## Alur POS & Transaksi

1. Kasir membuka `/kasir`, memilih menu (hanya menu aktif yang tampil), lalu
   mengatur kuantitas di panel pesanan.
2. Tekan **Bayar**, pilih **Tunai** (uang diterima harus ≥ total, kembalian
   dihitung otomatis) atau **QRIS** (kasir mencentang konfirmasi manual).
3. `POST /api/transaksi` menyimpan header + detail dalam satu operasi atomik.
   Server memvalidasi menu aktif, menghitung ulang harga/subtotal/total dengan
   `Prisma.Decimal`, dan menolak permintaan yang tidak valid.
4. Setelah berhasil, struk 58 mm dapat dicetak lewat dialog print browser.
   Transaksi langsung muncul di `/riwayat` (filter tanggal/kata kunci).

| Endpoint | Akses | Fungsi |
| :--- | :--- | :--- |
| `POST /api/auth/login` · `POST /api/auth/logout` | publik / sesi | Autentikasi |
| `/api/menu` | owner | CRUD master menu; `DELETE /api/menu/:id` menghapus menu |
| `/api/users` | owner | CRUD akun kasir |
| `/api/pos/menu` | kasir | Daftar menu aktif untuk POS |
| `POST /api/transaksi` | kasir | Simpan transaksi |
| `GET /api/transaksi` | owner + kasir | Riwayat transaksi (`?date=YYYY-MM-DD`, `?q=`) |
| `GET /api/stok` | owner + kasir | Daftar catatan stok (`?status=perlu_dibeli`) |
| `POST /api/stok` | kasir | Catat bahan yang menipis |
| `PATCH /api/stok/:id` | owner | Tandai bahan sudah dibeli |
| `GET /api/laporan` | owner | Rekap penjualan (`?from=YYYY-MM-DD&to=YYYY-MM-DD`) |

## Alur Catatan Stok

1. Kasir membuka `/stok`, mengisi nama bahan dan keterangan (opsional), lalu
   menekan **Catat Bahan**. Status awal selalu `perlu_dibeli`.
2. Owner membuka `/stok`, meninjau daftar belanja, lalu menekan
   **Tandai Sudah Dibeli**. Server mencatat owner yang memvalidasi.
3. Catatan yang sudah dibeli tetap tersimpan sebagai riwayat, tidak dihapus.
4. Hanya kasir yang boleh membuat catatan dan hanya owner yang boleh
   memvalidasi status.

## Alur Laporan & Tutup Buku

1. Owner membuka `/laporan`, memilih periode **Hari Ini**, **7 Hari**,
   **Bulan Ini**, atau rentang tanggal kustom.
2. Ringkasan menampilkan total omzet, jumlah transaksi, total Tunai, total QRIS,
   rekap harian, rekap kasir, dan menu terlaris.
3. Gunakan **Ringkasan Tutup Buku** untuk mencocokkan uang laci (Tunai) dan
   mutasi rekening (QRIS).
4. Tombol **Cetak Laporan** membuka dialog print browser; hanya area laporan
   yang ikut tercetak.

## Aturan Penting

- Menu boleh dihapus permanen oleh owner. Riwayat transaksi tetap utuh karena
  detail transaksi menyimpan snapshot nama/harga dan `menu_id` menjadi `NULL`.
  Akun kasir tidak dihapus permanen; gunakan status `is_active`.
- Harga menggunakan `NUMERIC(12,2)` dan divalidasi > 0 di server.
- Transaksi hanya boleh dibuat oleh kasir; owner hanya membaca riwayat.
- Harga, nama menu, subtotal, dan total transaksi selalu dihitung ulang di server
  dan disimpan sebagai snapshot, bukan dipercaya dari client.
- Pembayaran tunai mensyaratkan `jumlah_bayar >= total`; QRIS dicatat sebesar
  total setelah konfirmasi manual kasir.
- Catatan stok tidak dihapus; status `perlu_dibeli` berubah menjadi
  `sudah_dibeli` setelah divalidasi owner.
- Laporan penjualan hanya dapat dibuka owner dan memakai hari kalender WIB.
- Password di-hash bcrypt dan tidak pernah dikembalikan oleh API.
- Hak akses diperiksa di middleware dan di setiap Route Handler.
