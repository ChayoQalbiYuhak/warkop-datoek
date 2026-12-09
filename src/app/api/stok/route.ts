import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { requireRole } from '@/lib/guards';
import { prisma } from '@/lib/prisma';
import { toStockNoteDto } from '@/lib/serializers';
import { formatZodError, stockCreateSchema } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LIST_LIMIT = 300;

const stockInclude = {
  pencatat: { select: { id: true, nama: true, username: true } },
  validator: { select: { id: true, nama: true, username: true } }
} satisfies Prisma.StokBahanBakuInclude;

/** Kasir mencatat bahan menipis, owner meninjau daftarnya. */
export async function GET(request: Request) {
  const guard = await requireRole(['owner', 'kasir']);
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const status = url.searchParams.get('status');

  const where: Prisma.StokBahanBakuWhereInput = {};
  if (status === 'perlu_dibeli' || status === 'sudah_dibeli') {
    where.statusPembelian = status;
  }

  const notes = await prisma.stokBahanBaku.findMany({
    where,
    include: stockInclude,
    orderBy: [{ statusPembelian: 'asc' }, { createdAt: 'desc' }],
    take: LIST_LIMIT
  });

  return NextResponse.json({ data: notes.map(toStockNoteDto) });
}

/** Hanya kasir yang boleh menambah catatan stok. */
export async function POST(request: Request) {
  const guard = await requireRole(['kasir']);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Format request tidak valid.' }, { status: 400 });
  }

  const parsed = stockCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  const catatan = parsed.data.catatan?.trim() || null;

  const note = await prisma.stokBahanBaku.create({
    data: {
      namaBahan: parsed.data.namaBahan,
      catatan,
      dicatatOleh: guard.user.id
    },
    include: stockInclude
  });

  return NextResponse.json({ data: toStockNoteDto(note) }, { status: 201 });
}
