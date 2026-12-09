import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireRole } from '@/lib/guards';
import { prisma } from '@/lib/prisma';
import { toTransaksiDto } from '@/lib/serializers';
import {
  TRANSACTION_DATE_PATTERN,
  formatZodError,
  transactionCreateSchema
} from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LIST_LIMIT = 200;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const transaksiInclude = {
  user: { select: { id: true, nama: true, username: true } },
  detail: true
} satisfies Prisma.TransaksiInclude;

/**
 * Riwayat transaksi. Owner dan kasir boleh melihat; penyaringan tanggal
 * memakai hari kalender WIB (00.00–23.59 WIB).
 */
export async function GET(request: Request) {
  const guard = await requireRole(['owner', 'kasir']);
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const date = url.searchParams.get('date')?.trim();
  const keyword = url.searchParams.get('q')?.trim();

  const where: Prisma.TransaksiWhereInput = {};

  if (date) {
    if (!TRANSACTION_DATE_PATTERN.test(date)) {
      return NextResponse.json({ message: 'Format tanggal tidak valid.' }, { status: 400 });
    }

    const start = new Date(`${date}T00:00:00+07:00`);
    if (Number.isNaN(start.getTime())) {
      return NextResponse.json({ message: 'Tanggal tidak valid.' }, { status: 400 });
    }

    where.tanggalTransaksi = { gte: start, lt: new Date(start.getTime() + DAY_IN_MS) };
  }

  if (keyword) {
    const search: Prisma.TransaksiWhereInput[] = [
      { user: { nama: { contains: keyword, mode: 'insensitive' } } },
      { user: { username: { contains: keyword, mode: 'insensitive' } } },
      { detail: { some: { namaMenuSnapshot: { contains: keyword, mode: 'insensitive' } } } }
    ];

    if (/^\d{1,18}$/.test(keyword)) {
      search.push({ id: BigInt(keyword) });
    }

    where.OR = search;
  }

  const transactions = await prisma.transaksi.findMany({
    where,
    include: transaksiInclude,
    orderBy: [{ tanggalTransaksi: 'desc' }, { id: 'desc' }],
    take: LIST_LIMIT
  });

  return NextResponse.json({ data: transactions.map(toTransaksiDto) });
}

/**
 * Menyimpan transaksi POS secara atomik: header + detail dibuat dalam satu
 * operasi. Harga dan nama menu diambil ulang dari database (bukan dari client)
 * lalu disimpan sebagai snapshot.
 */
export async function POST(request: Request) {
  const guard = await requireRole(['kasir']);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Format request tidak valid.' }, { status: 400 });
  }

  const parsed = transactionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  // Gabungkan baris dengan menu yang sama agar tidak ada duplikasi.
  const quantities = new Map<string, number>();
  for (const item of parsed.data.items) {
    quantities.set(item.menuId, (quantities.get(item.menuId) ?? 0) + item.kuantitas);
  }

  if ([...quantities.values()].some((qty) => qty > 99)) {
    return NextResponse.json(
      { message: 'Kuantitas maksimal 99 per menu.' },
      { status: 400 }
    );
  }

  const menuIds = [...quantities.keys()].map((id) => BigInt(id));
  const menus = await prisma.menu.findMany({
    where: { id: { in: menuIds }, isActive: true }
  });

  if (menus.length !== menuIds.length) {
    return NextResponse.json(
      { message: 'Ada menu yang sudah tidak tersedia. Muat ulang daftar menu.' },
      { status: 409 }
    );
  }

  const menuById = new Map(menus.map((menu) => [menu.id.toString(), menu]));

  const lines = [...quantities.entries()].map(([menuId, kuantitas]) => {
    const menu = menuById.get(menuId)!;
    return {
      menuId: menu.id,
      namaMenu: menu.namaMenu,
      hargaSatuan: new Prisma.Decimal(menu.harga),
      kuantitas,
      subtotal: new Prisma.Decimal(menu.harga).mul(kuantitas)
    };
  });

  const totalHarga = lines.reduce(
    (total, line) => total.add(line.subtotal),
    new Prisma.Decimal(0)
  );

  let jumlahBayar: Prisma.Decimal;
  let kembalian: Prisma.Decimal;

  if (parsed.data.metodePembayaran === 'cash') {
    if (parsed.data.jumlahBayar === undefined) {
      return NextResponse.json({ message: 'Jumlah bayar wajib diisi.' }, { status: 400 });
    }

    jumlahBayar = new Prisma.Decimal(parsed.data.jumlahBayar);
    if (jumlahBayar.lt(totalHarga)) {
      return NextResponse.json(
        { message: 'Jumlah bayar kurang dari total tagihan.' },
        { status: 400 }
      );
    }
    kembalian = jumlahBayar.sub(totalHarga);
  } else {
    jumlahBayar = totalHarga;
    kembalian = new Prisma.Decimal(0);
  }

  const transaksi = await prisma.transaksi.create({
    data: {
      userId: guard.user.id,
      totalHarga,
      metodePembayaran: parsed.data.metodePembayaran,
      jumlahBayar,
      kembalian,
      detail: {
        create: lines.map((line) => ({
          menuId: line.menuId,
          namaMenuSnapshot: line.namaMenu,
          hargaSatuan: line.hargaSatuan,
          kuantitas: line.kuantitas,
          subtotal: line.subtotal
        }))
      }
    },
    include: transaksiInclude
  });

  return NextResponse.json({ data: toTransaksiDto(transaksi) }, { status: 201 });
}
