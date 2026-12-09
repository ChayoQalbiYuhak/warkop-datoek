import { NextResponse } from 'next/server';
import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function clearCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, '', {
    ...sessionCookieOptions(),
    maxAge: 0
  });
  return response;
}

export async function POST() {
  return clearCookie(NextResponse.json({ message: 'Logout berhasil.' }));
}

/**
 * Dipakai saat layout server menemukan sesi yang akunnya sudah nonaktif:
 * bersihkan cookie lalu kembali ke halaman login.
 */
export async function GET(request: Request) {
  const loginUrl = new URL('/login', request.url);
  return clearCookie(NextResponse.redirect(loginUrl));
}
