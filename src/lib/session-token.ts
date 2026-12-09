import { SignJWT, jwtVerify } from 'jose';
import type { Role } from '@/types';

export const SESSION_COOKIE = 'warkop_session';
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 jam — satu shift

export interface SessionPayload {
  sub: string;
  nama: string;
  username: string;
  role: Role;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET belum diatur atau kurang dari 32 karakter. Periksa file .env.');
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: {
  id: string;
  nama: string;
  username: string;
  role: Role;
}): Promise<string> {
  return new SignJWT({ nama: user.nama, username: user.username, role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      !payload.sub ||
      typeof payload.nama !== 'string' ||
      typeof payload.username !== 'string' ||
      (payload.role !== 'owner' && payload.role !== 'kasir')
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      nama: payload.nama,
      username: payload.username,
      role: payload.role
    };
  } catch {
    return null;
  }
}
