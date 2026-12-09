import { PrismaClient, UserRole, MenuKategori } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

const ownerPassword = process.env.SEED_OWNER_PASSWORD ?? 'datoek123';
const kasirPassword = process.env.SEED_KASIR_PASSWORD ?? 'datoek123';

const menuSeed: Array<{
  namaMenu: string;
  kategori: MenuKategori;
  harga: number;
  fotoUrl: string;
  isActive: boolean;
}> = [
  { namaMenu: 'Kopi Hitam', kategori: MenuKategori.Kopi, harga: 5000, fotoUrl: '/img/menu/kopi-hitam.jpg', isActive: true },
  { namaMenu: 'Kopi Susu', kategori: MenuKategori.Kopi, harga: 8000, fotoUrl: '/img/menu/kopi-susu.jpg', isActive: true },
  { namaMenu: 'Es Kopi Susu Aren', kategori: MenuKategori.Kopi, harga: 15000, fotoUrl: '/img/menu/es-kopi-aren.jpg', isActive: true },
  { namaMenu: 'Es Teh Manis', kategori: MenuKategori.Non_Kopi, harga: 5000, fotoUrl: '/img/menu/es-teh.jpg', isActive: true },
  { namaMenu: 'Es Jeruk', kategori: MenuKategori.Non_Kopi, harga: 7000, fotoUrl: '/img/menu/es-jeruk.jpg', isActive: false },
  { namaMenu: 'Indomie Goreng Telur', kategori: MenuKategori.Makanan, harga: 12000, fotoUrl: '/img/menu/indomie-goreng.jpg', isActive: true },
  { namaMenu: 'Roti Bakar Coklat Keju', kategori: MenuKategori.Makanan, harga: 15000, fotoUrl: '/img/menu/roti-bakar.jpg', isActive: true },
  { namaMenu: 'Pisang Goreng', kategori: MenuKategori.Snack, harga: 10000, fotoUrl: '/img/menu/pisang-goreng.jpg', isActive: true },
  { namaMenu: 'Tempe Mendoan', kategori: MenuKategori.Snack, harga: 10000, fotoUrl: '/img/menu/mendoan.jpg', isActive: true }
];

async function main() {
  const [ownerHash, kasirHash] = await Promise.all([
    hash(ownerPassword, 10),
    hash(kasirPassword, 10)
  ]);

  const owner = await prisma.user.upsert({
    where: { username: 'datoek' },
    update: {
      nama: 'Pak Datoek',
      passwordHash: ownerHash,
      role: UserRole.owner,
      isActive: true
    },
    create: {
      nama: 'Pak Datoek',
      username: 'datoek',
      passwordHash: ownerHash,
      role: UserRole.owner,
      isActive: true
    }
  });

  const kasir = await prisma.user.upsert({
    where: { username: 'rina' },
    update: {
      nama: 'Rina Wulandari',
      passwordHash: kasirHash,
      role: UserRole.kasir,
      isActive: true
    },
    create: {
      nama: 'Rina Wulandari',
      username: 'rina',
      passwordHash: kasirHash,
      role: UserRole.kasir,
      isActive: true
    }
  });

  for (const menu of menuSeed) {
    await prisma.menu.upsert({
      where: { namaMenu: menu.namaMenu },
      update: {
        kategori: menu.kategori,
        harga: menu.harga,
        fotoUrl: menu.fotoUrl,
        isActive: menu.isActive
      },
      create: menu
    });
  }

  console.log('Seed selesai:');
  console.log(`  Owner : ${owner.nama} (@${owner.username})`);
  console.log(`  Kasir : ${kasir.nama} (@${kasir.username})`);
  console.log(`  Menu  : ${menuSeed.length} item`);
  console.log('  Password awal mengikuti SEED_OWNER_PASSWORD / SEED_KASIR_PASSWORD.');
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
