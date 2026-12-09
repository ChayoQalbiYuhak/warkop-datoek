import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { hash } from 'bcryptjs';
import { requireRole } from '@/lib/guards';
import { prisma } from '@/lib/prisma';
import { toCashierDto } from '@/lib/serializers';
import { cashierCreateSchema, formatZodError } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireRole(['owner']);
  if (!guard.ok) return guard.response;

  const users = await prisma.user.findMany({
    where: { role: 'kasir' },
    select: {
      id: true,
      nama: true,
      username: true,
      role: true,
      isActive: true,
      createdAt: true
    },
    orderBy: { createdAt: 'asc' }
  });

  return NextResponse.json({ data: users.map(toCashierDto) });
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

  const parsed = cashierCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  try {
    const passwordHash = await hash(parsed.data.password, 10);
    const user = await prisma.user.create({
      data: {
        nama: parsed.data.nama,
        username: parsed.data.username,
        passwordHash,
        role: 'kasir',
        isActive: parsed.data.isActive ?? true
      },
      select: {
        id: true,
        nama: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    return NextResponse.json({ data: toCashierDto(user) }, { status: 201 });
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
