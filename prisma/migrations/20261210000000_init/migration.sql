-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('owner', 'kasir');

-- CreateEnum
CREATE TYPE "MenuKategori" AS ENUM ('Kopi', 'Non-Kopi', 'Makanan', 'Snack');

-- CreateEnum
CREATE TYPE "MetodePembayaran" AS ENUM ('cash', 'qris');

-- CreateEnum
CREATE TYPE "StatusPembelian" AS ENUM ('perlu_dibeli', 'sudah_dibeli');

-- CreateTable
CREATE TABLE "users" (
    "id" BIGSERIAL NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "menu" (
    "id" BIGSERIAL NOT NULL,
    "nama_menu" VARCHAR(100) NOT NULL,
    "kategori" "MenuKategori" NOT NULL,
    "harga" DECIMAL(12,2) NOT NULL,
    "foto_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "menu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transaksi" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "tanggal_transaksi" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total_harga" DECIMAL(12,2) NOT NULL,
    "metode_pembayaran" "MetodePembayaran" NOT NULL,
    "jumlah_bayar" DECIMAL(12,2) NOT NULL,
    "kembalian" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transaksi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "detail_transaksi" (
    "id" BIGSERIAL NOT NULL,
    "transaksi_id" BIGINT NOT NULL,
    "menu_id" BIGINT NOT NULL,
    "nama_menu_snapshot" VARCHAR(100) NOT NULL,
    "harga_satuan" DECIMAL(12,2) NOT NULL,
    "kuantitas" INTEGER NOT NULL,
    "subtotal" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "detail_transaksi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stok_bahan_baku" (
    "id" BIGSERIAL NOT NULL,
    "nama_bahan" VARCHAR(100) NOT NULL,
    "status_pembelian" "StatusPembelian" NOT NULL DEFAULT 'perlu_dibeli',
    "dicatat_oleh" BIGINT NOT NULL,
    "divalidasi_oleh" BIGINT,
    "catatan" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "stok_bahan_baku_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "menu_nama_menu_key" ON "menu"("nama_menu");

-- CreateIndex
CREATE INDEX "menu_kategori_idx" ON "menu"("kategori");

-- CreateIndex
CREATE INDEX "transaksi_user_id_idx" ON "transaksi"("user_id");

-- CreateIndex
CREATE INDEX "transaksi_tanggal_transaksi_idx" ON "transaksi"("tanggal_transaksi");

-- CreateIndex
CREATE INDEX "transaksi_metode_pembayaran_idx" ON "transaksi"("metode_pembayaran");

-- CreateIndex
CREATE INDEX "detail_transaksi_transaksi_id_idx" ON "detail_transaksi"("transaksi_id");

-- CreateIndex
CREATE INDEX "detail_transaksi_menu_id_idx" ON "detail_transaksi"("menu_id");

-- CreateIndex
CREATE INDEX "stok_bahan_baku_status_pembelian_idx" ON "stok_bahan_baku"("status_pembelian");

-- CreateIndex
CREATE INDEX "stok_bahan_baku_dicatat_oleh_idx" ON "stok_bahan_baku"("dicatat_oleh");

-- AddForeignKey
ALTER TABLE "transaksi" ADD CONSTRAINT "transaksi_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_transaksi" ADD CONSTRAINT "detail_transaksi_transaksi_id_fkey" FOREIGN KEY ("transaksi_id") REFERENCES "transaksi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_transaksi" ADD CONSTRAINT "detail_transaksi_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stok_bahan_baku" ADD CONSTRAINT "stok_bahan_baku_dicatat_oleh_fkey" FOREIGN KEY ("dicatat_oleh") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stok_bahan_baku" ADD CONSTRAINT "stok_bahan_baku_divalidasi_oleh_fkey" FOREIGN KEY ("divalidasi_oleh") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

