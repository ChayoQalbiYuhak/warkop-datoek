-- Menu boleh dihapus permanen dari master menu.
-- Detail transaksi lama tetap tersimpan karena nama dan harga sudah berupa snapshot.
-- Referensi menu pada detail transaksi di-set NULL saat menu dihapus.

ALTER TABLE "detail_transaksi" DROP CONSTRAINT IF EXISTS "detail_transaksi_menu_id_fkey";

ALTER TABLE "detail_transaksi" ALTER COLUMN "menu_id" DROP NOT NULL;

ALTER TABLE "detail_transaksi"
  ADD CONSTRAINT "detail_transaksi_menu_id_fkey"
  FOREIGN KEY ("menu_id") REFERENCES "menu"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
