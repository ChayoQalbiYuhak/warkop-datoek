import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/guards';
import { prisma } from '@/lib/prisma';
import {
  TRANSACTION_DATE_PATTERN
} from '@/lib/validators';
import { addDaysInput, jakartaDateKey, todayInputValue } from '@/utils/date';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 366;

interface DayBucket {
  date: string;
  count: number;
  cash: number;
  qris: number;
  total: number;
}

interface CashierBucket {
  id: string;
  nama: string;
  username: string;
  count: number;
  cash: number;
  qris: number;
  total: number;
}

function parseDay(value: string): Date | null {
  if (!TRANSACTION_DATE_PATTERN.test(value)) return null;
  const date = new Date(`${value}T00:00:00+07:00`);
  if (Number.isNaN(date.getTime()) || jakartaDateKey(date) !== value) return null;
  return date;
}

/**
 * Rekap penjualan owner: total omzet, jumlah transaksi, pemisahan tunai/QRIS,
 * rekap harian, rekap kasir, dan menu terlaris dalam rentang tanggal WIB.
 */
export async function GET(request: Request) {
  const guard = await requireRole(['owner']);
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const from = url.searchParams.get('from')?.trim() || todayInputValue();
  const to = url.searchParams.get('to')?.trim() || from;

  const start = parseDay(from);
  const endStart = parseDay(to);

  if (!start || !endStart) {
    return NextResponse.json(
      { message: 'Tanggal laporan tidak valid. Gunakan format YYYY-MM-DD.' },
      { status: 400 }
    );
  }

  if (start.getTime() > endStart.getTime()) {
    return NextResponse.json(
      { message: 'Tanggal awal tidak boleh melewati tanggal akhir.' },
      { status: 400 }
    );
  }

  const dayCount = Math.round((endStart.getTime() - start.getTime()) / DAY_IN_MS) + 1;
  if (dayCount > MAX_RANGE_DAYS) {
    return NextResponse.json(
      { message: `Rentang laporan maksimal ${MAX_RANGE_DAYS} hari.` },
      { status: 400 }
    );
  }

  const endExclusive = new Date(endStart.getTime() + DAY_IN_MS);

  const transactions = await prisma.transaksi.findMany({
    where: {
      tanggalTransaksi: { gte: start, lt: endExclusive }
    },
    select: {
      id: true,
      tanggalTransaksi: true,
      totalHarga: true,
      metodePembayaran: true,
      user: { select: { id: true, nama: true, username: true } }
    },
    orderBy: { tanggalTransaksi: 'asc' }
  });

  const days: DayBucket[] = Array.from({ length: dayCount }, (_, index) => ({
    date: addDaysInput(from, index),
    count: 0,
    cash: 0,
    qris: 0,
    total: 0
  }));
  const dayByDate = new Map(days.map((day) => [day.date, day]));
  const cashierById = new Map<string, CashierBucket>();

  let totalOmzet = 0;
  let cashTotal = 0;
  let qrisTotal = 0;
  let cashCount = 0;
  let qrisCount = 0;

  for (const transaction of transactions) {
    const amount = Number(transaction.totalHarga);
    const key = jakartaDateKey(transaction.tanggalTransaksi);
    const day = dayByDate.get(key);

    if (day) {
      day.count += 1;
      day.total += amount;
      if (transaction.metodePembayaran === 'cash') {
        day.cash += amount;
      } else {
        day.qris += amount;
      }
    }

    const cashierId = transaction.user.id.toString();
    const cashier = cashierById.get(cashierId) ?? {
      id: cashierId,
      nama: transaction.user.nama,
      username: transaction.user.username,
      count: 0,
      cash: 0,
      qris: 0,
      total: 0
    };

    cashier.count += 1;
    cashier.total += amount;
    if (transaction.metodePembayaran === 'cash') {
      cashier.cash += amount;
      cashTotal += amount;
      cashCount += 1;
    } else {
      cashier.qris += amount;
      qrisTotal += amount;
      qrisCount += 1;
    }

    cashierById.set(cashierId, cashier);
    totalOmzet += amount;
  }

  const topMenuGroups = await prisma.detailTransaksi.groupBy({
    by: ['namaMenuSnapshot'],
    where: {
      transaksi: {
        tanggalTransaksi: { gte: start, lt: endExclusive }
      }
    },
    _sum: { kuantitas: true, subtotal: true },
    orderBy: { _sum: { kuantitas: 'desc' } },
    take: 5
  });

  return NextResponse.json({
    data: {
      from,
      to,
      generatedAt: new Date().toISOString(),
      totalOmzet,
      totalTransaksi: transactions.length,
      cash: { count: cashCount, total: cashTotal },
      qris: { count: qrisCount, total: qrisTotal },
      days,
      cashiers: [...cashierById.values()].sort((a, b) => b.total - a.total),
      topMenus: topMenuGroups.map((group) => ({
        namaMenu: group.namaMenuSnapshot,
        kuantitas: group._sum.kuantitas ?? 0,
        omzet: Number(group._sum.subtotal ?? 0)
      }))
    }
  });
}
