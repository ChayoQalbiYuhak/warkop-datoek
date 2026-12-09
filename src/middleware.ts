import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session-token';

const PUBLIC_PAGES = ['/login'];
const PUBLIC_APIS = ['/api/auth/login', '/api/auth/logout'];

const OWNER_PREFIXES = [
  '/master-menu',
  '/akun-kasir',
  '/laporan',
  '/api/menu',
  '/api/users',
  '/api/laporan'
];
const KASIR_PREFIXES = ['/kasir', '/api/pos'];

function isPrefixed(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith('/api/');

  if (PUBLIC_APIS.some((api) => pathname === api)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    if (isApi) {
      return NextResponse.json(
        { message: 'Sesi tidak valid. Silakan login kembali.' },
        { status: 401 }
      );
    }

    if (PUBLIC_PAGES.includes(pathname)) {
      return NextResponse.next();
    }

    const loginUrl = new URL('/login', request.url);
    if (pathname !== '/') loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === '/login') {
    return NextResponse.redirect(
      new URL(session.role === 'owner' ? '/master-menu' : '/kasir', request.url)
    );
  }

  if (session.role === 'kasir' && isPrefixed(pathname, OWNER_PREFIXES)) {
    if (isApi) {
      return NextResponse.json(
        { message: 'Anda tidak memiliki akses ke fitur ini.' },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL('/kasir', request.url));
  }

  if (session.role === 'owner' && isPrefixed(pathname, KASIR_PREFIXES)) {
    if (isApi) {
      return NextResponse.json(
        { message: 'Fitur kasir hanya dapat diakses oleh kasir.' },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL('/master-menu', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|img/).*)']
};
