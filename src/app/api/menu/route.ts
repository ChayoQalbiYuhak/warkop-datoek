import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireRole } from '@/lib/guards';
import { toPrismaKategori } from '@/lib/menu-category';
import { prisma } from '@/lib/prisma';
import { toMenuDto } from '@/lib/serializers';
import { formatZodError, menuCreateSchema } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireRole(['owner']);
  if (!guard.ok) return guard.response;

  const menus = await prisma.menu.findMany({ orderBy: { createdAt: 'asc' } });
  return NextResponse.json({ data: menus.map(toMenuDto) });
}

export async function POST(request: Request) {
  const guard = await requireRole(['owner']);
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Format request tidak valid.' }, { status: 400 });
  }

  const parsed = menuCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  try {
    const menu = await prisma.menu.create({
      data: {
        namaMenu: parsed.data.namaMenu,
        kategori: toPrismaKategori(parsed.data.kategori),
        harga: parsed.data.harga,
        fotoUrl: parsed.data.fotoUrl ? parsed.data.fotoUrl : null,
        isActive: parsed.data.isActive ?? true
      }
    });

    return NextResponse.json({ data: toMenuDto(menu) }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json(
        { message: 'Nama menu sudah digunakan. Gunakan nama lain.' },
        { status: 409 }
      );
    }
    throw error;
  }
}
