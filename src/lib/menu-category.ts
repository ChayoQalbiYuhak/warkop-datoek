import { MenuKategori } from '@prisma/client';
import type { MenuCategory } from '@/types';

/**
 * Prisma tidak mengizinkan tanda hubung pada nama nilai enum,
 * jadi "Non-Kopi" disimpan sebagai "Non_Kopi" dan dipetakan di sini.
 */
export function toPrismaKategori(kategori: MenuCategory): MenuKategori {
  return kategori === 'Non-Kopi' ? MenuKategori.Non_Kopi : (kategori as MenuKategori);
}

export function fromPrismaKategori(kategori: MenuKategori): MenuCategory {
  return kategori === MenuKategori.Non_Kopi ? 'Non-Kopi' : (kategori as MenuCategory);
}
