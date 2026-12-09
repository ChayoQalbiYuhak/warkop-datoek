import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { requireRole } from '@/lib/guards';
import { prisma } from '@/lib/prisma';
import { toStockNoteDto } from '@/lib/serializers';
import { formatZodError, parseId, stockUpdateSchema } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const stockInclude = {
  pencatat: { select: { id: true, nama: true, username: true } },
  validator: { select: { id: true, nama: true, username: true } }
} satisfies Prisma.StokBahanBakuInclude;

/** Owner memvalidasi catatan stok menjadi "sudah dibeli". */
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireRole(['owner']);
  if (!guard.ok) return guard.response;

  const id = parseId(params.id);
  if (!id) {
    return NextResponse.json({ message: 'Catatan stok tidak valid.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Format request tidak valid.' }, { status: 400 });
  }

  const parsed = stockUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  const existing = await prisma.stokBahanBaku.findUnique({
    where: { id },
    include: stockInclude
  });

  if (!existing) {
    return NextResponse.json({ message: 'Catatan stok tidak ditemukan.' }, { status: 404 });
  }

  if (existing.statusPembelian === 'sudah_dibeli') {
    return NextResponse.json({ data: toStockNoteDto(existing) });
  }

  const updated = await prisma.stokBahanBaku.update({
    where: { id },
    data: {
      statusPembelian: 'sudah_dibeli',
      divalidasiOleh: guard.user.id
    },
    include: stockInclude
  });

  return NextResponse.json({ data: toStockNoteDto(updated) });
}
