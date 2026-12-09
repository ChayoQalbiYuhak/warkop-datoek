import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { hash } from 'bcryptjs';
import { requireRole } from '@/lib/guards';
import { prisma } from '@/lib/prisma';
import { toCashierDto } from '@/lib/serializers';
import { cashierUpdateSchema, formatZodError, parseId } from '@/lib/validators';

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
    return NextResponse.json({ message: 'ID akun tidak valid.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Format request tidak valid.' }, { status: 400 });
  }

  const parsed = cashierUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.role !== 'kasir') {
    return NextResponse.json(
      { message: 'Akun kasir tidak ditemukan.' },
      { status: 404 }
    );
  }

  const data: Prisma.UserUpdateInput = {};
  if (parsed.data.nama !== undefined) data.nama = parsed.data.nama;
  if (parsed.data.username !== undefined) data.username = parsed.data.username;
  if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;
  if (parsed.data.password) data.passwordHash = await hash(parsed.data.password, 10);

  try {
    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        nama: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    return NextResponse.json({ data: toCashierDto(user) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json(
        { message: 'Username sudah digunakan. Gunakan username lain.' },
        { status: 409 }
      );
    }
    throw error;
  }
}

export async function DELETE() {
  return NextResponse.json(
    {
      message:
        'Akun kasir tidak dihapus permanen. Gunakan status nonaktif agar riwayat transaksi tetap utuh.'
    },
    { status: 405 }
  );
}
