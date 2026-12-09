import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';
import { createSessionToken } from '@/lib/session-token';
import { formatZodError, loginSchema } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Format request tidak valid.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: formatZodError(parsed.error) }, { status: 400 });
  }

  const username = parsed.data.username.toLowerCase();
  const user = await prisma.user.findUnique({ where: { username } });
  const passwordMatches = user ? await compare(parsed.data.password, user.passwordHash) : false;

  if (!user || !passwordMatches) {
    return NextResponse.json(
      { message: 'Username atau password salah.' },
      { status: 401 }
    );
  }

  if (!user.isActive) {
    return NextResponse.json(
      { message: 'Akun Anda dinonaktifkan. Hubungi owner untuk mengaktifkan kembali.' },
      { status: 403 }
    );
  }

  const sessionUser = {
    id: user.id.toString(),
    nama: user.nama,
    username: user.username,
    role: user.role
  };

  let token: string;
  try {
    token = await createSessionToken(sessionUser);
  } catch {
    return NextResponse.json(
      { message: 'Konfigurasi server belum lengkap. Hubungi administrator.' },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ user: sessionUser });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
