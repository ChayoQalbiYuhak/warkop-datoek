import type { Menu, User } from '@prisma/client';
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
