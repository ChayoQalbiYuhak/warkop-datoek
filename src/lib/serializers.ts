import type { DetailTransaksi, Menu, Transaksi, User } from '@prisma/client';
import { transactionCode } from '@/utils/date';
import { fromPrismaKategori } from './menu-category';

export function toMenuDto(menu: Menu) {
  return {
    id: menu.id.toString(),
    namaMenu: menu.namaMenu,
    kategori: fromPrismaKategori(menu.kategori),
    harga: Number(menu.harga),
    fotoUrl: menu.fotoUrl,
    isActive: menu.isActive
  };
}

export function toCashierDto(
  user: Pick<User, 'id' | 'nama' | 'username' | 'role' | 'isActive' | 'createdAt'>
) {
  return {
    id: user.id.toString(),
    nama: user.nama,
    username: user.username,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString()
  };
}

export function toTransaksiDto(
  transaksi: Transaksi & {
    user: Pick<User, 'id' | 'nama' | 'username'>;
    detail: DetailTransaksi[];
  }
) {
  const id = transaksi.id.toString();
  const tanggal = transaksi.tanggalTransaksi.toISOString();

  return {
    id,
    code: transactionCode(id, tanggal),
    tanggalTransaksi: tanggal,
    totalHarga: Number(transaksi.totalHarga),
    metodePembayaran: transaksi.metodePembayaran,
    jumlahBayar: Number(transaksi.jumlahBayar),
    kembalian: Number(transaksi.kembalian),
    kasir: {
      id: transaksi.user.id.toString(),
      nama: transaksi.user.nama,
      username: transaksi.user.username
    },
    items: [...transaksi.detail]
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map((line) => ({
        id: line.id.toString(),
        menuId: line.menuId.toString(),
        namaMenu: line.namaMenuSnapshot,
        hargaSatuan: Number(line.hargaSatuan),
        kuantitas: line.kuantitas,
        subtotal: Number(line.subtotal)
      }))
  };
}
