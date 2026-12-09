-- Supabase mengekspos schema "public" melalui PostgREST (role anon/authenticated).
-- Aplikasi ini hanya mengakses database lewat Prisma dengan role postgres,
-- jadi cabut akses client Supabase dan aktifkan RLS sebagai lapisan kedua.
--
-- Dibungkus DO block agar migrasi tetap jalan di PostgreSQL lokal yang
-- tidak memiliki role anon/authenticated.

DO $$
DECLARE
  tabel text;
BEGIN
  FOREACH tabel IN ARRAY ARRAY[
    'users',
    'menu',
    'transaksi',
    'detail_transaksi',
    'stok_bahan_baku'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tabel);

    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON TABLE %I FROM anon', tabel);
    END IF;

    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('REVOKE ALL ON TABLE %I FROM authenticated', tabel);
    END IF;
  END LOOP;
END $$;

-- Minta PostgREST memuat ulang cache skema (hanya berefek di Supabase).
NOTIFY pgrst, 'reload schema';
