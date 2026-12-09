# Warkop Datoek — Sistem Informasi Manajemen Kasir & Inventaris

Aplikasi web untuk membantu operasional Warkop Datoek: autentikasi berbasis peran
(`owner` / `kasir`), pengelolaan master menu, dan pengelolaan akun kasir.

Dokumen perencanaan: [`sprint_planning_warkop_datoek.md`](./sprint_planning_warkop_datoek.md)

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

   - `DATABASE_URL` — connection string PostgreSQL (Supabase/Neon).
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
│  │  ├─ master-menu/       # CRUD menu (soft delete)
│  │  ├─ akun-kasir/        # CRUD akun kasir (nonaktifkan)
│  │  └─ kasir/             # Placeholder POS (Sprint 2)
│  └─ api/                  # Route handler auth, menu, users
├─ components/              # UI, layout, menu, users
├─ lib/                     # Prisma, session, guard, validasi
└─ middleware.ts            # Proteksi route & API per peran
prisma/
├─ schema.prisma            # 5 entitas utama
├─ migrations/              # SQL migrasi
└─ seed.ts                  # Data awal
```

## Aturan Penting

- Menu dan akun kasir **tidak dihapus permanen**; gunakan status `is_active`.
- Harga menggunakan `NUMERIC(12,2)` dan divalidasi > 0 di server.
- Password di-hash bcrypt dan tidak pernah dikembalikan oleh API.
- Hak akses diperiksa di middleware dan di setiap Route Handler.
