import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireRole } from '@/lib/guards';
import { toPrismaKategori } from '@/lib/menu-category';
import { prisma } from '@/lib/prisma';
import { toMenuDto } from '@/lib/serializers';
import { formatZodError, menuUpdateSchema, parseId } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireRole(['owner']);
  if (!guard.ok) return guard.response;

  const id = parseId(params.id);
  if (!id) {
    return NextResponse.json({ message: 'ID menu tidak valid.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Format request tidak valid.' }, { status: 400 });
  }

  const parsed = menuUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  const data: Prisma.MenuUpdateInput = {};
  if (parsed.data.namaMenu !== undefined) data.namaMenu = parsed.data.namaMenu;
  if (parsed.data.kategori !== undefined) data.kategori = toPrismaKategori(parsed.data.kategori);
  if (parsed.data.harga !== undefined) data.harga = parsed.data.harga;
  if (parsed.data.fotoUrl !== undefined) data.fotoUrl = parsed.data.fotoUrl ? parsed.data.fotoUrl : null;
  if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;

  try {
    const menu = await prisma.menu.update({ where: { id }, data });
    return NextResponse.json({ data: toMenuDto(menu) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json({ message: 'Menu tidak ditemukan.' }, { status: 404 });
      }
      if (error.code === 'P2002') {
        return NextResponse.json(
          { message: 'Nama menu sudah digunakan. Gunakan nama lain.' },
          { status: 409 }
        );
      }
    }
    throw error;
  }
}

/** Hapus menu dari master. Riwayat transaksi tetap utuh lewat snapshot. */
export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireRole(['owner']);
  if (!guard.ok) return guard.response;

  const id = parseId(params.id);
  if (!id) {
    return NextResponse.json({ message: 'ID menu tidak valid.' }, { status: 400 });
  }

  const deleted = await prisma.menu.deleteMany({ where: { id } });

  if (deleted.count === 0) {
    return NextResponse.json({ message: 'Menu tidak ditemukan.' }, { status: 404 });
  }

  return NextResponse.json({ data: { id: id.toString() } });
}
