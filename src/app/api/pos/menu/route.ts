import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/guards';
import { prisma } from '@/lib/prisma';
import { toMenuDto } from '@/lib/serializers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Menu untuk layar POS: hanya yang aktif, diakses oleh kasir. */
export async function GET() {
  const guard = await requireRole(['kasir']);
  if (!guard.ok) return guard.response;

  const menus = await prisma.menu.findMany({
    where: { isActive: true },
    orderBy: [{ kategori: 'asc' }, { namaMenu: 'asc' }]
  });

  return NextResponse.json({ data: menus.map(toMenuDto) });
}
