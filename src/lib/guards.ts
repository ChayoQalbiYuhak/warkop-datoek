import { NextResponse } from 'next/server';
import type { User } from '@prisma/client';
import { prisma } from './prisma';
import { getSession } from './session';
import type { Role } from '@/types';

export type GuardResult =
  | { ok: true; user: User }
  | { ok: false; response: NextResponse };

/**
 * Memastikan request memiliki sesi valid, peran yang diizinkan,
 * dan akun masih aktif di database (bukan hanya pada token).
 */
export async function requireRole(roles: Role[]): Promise<GuardResult> {
  const session = await getSession();

  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { message: 'Sesi tidak valid. Silakan login kembali.' },
        { status: 401 }
      )
    };
  }

  if (!roles.includes(session.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { message: 'Anda tidak memiliki akses ke fitur ini.' },
        { status: 403 }
      )
    };
  }

  let user: User | null = null;
  try {
    user = await prisma.user.findUnique({ where: { id: BigInt(session.sub) } });
  } catch {
    user = null;
  }

  if (!user || !user.isActive) {
    return {
      ok: false,
      response: NextResponse.json(
        { message: 'Akun tidak aktif atau tidak ditemukan. Silakan login kembali.' },
        { status: 401 }
      )
    };
  }

  return { ok: true, user };
}
