import { NextResponse } from 'next/server';
import { z, type ZodError } from 'zod';

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export function formatZodError(error: ZodError): string {
  return error.issues[0]?.message ?? 'Data yang dikirim tidak valid.';
}

export function parseId(value: string): bigint | null {
  if (!/^\d+$/.test(value)) return null;
  try {
    return BigInt(value);
  } catch {
    return null;
  }
}

const kategoriSchema = z.enum(['Kopi', 'Non-Kopi', 'Makanan', 'Snack'], {
  errorMap: () => ({ message: 'Kategori menu tidak valid.' })
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi.').max(50, 'Username terlalu panjang.'),
  password: z.string().min(1, 'Password wajib diisi.')
});

export const menuCreateSchema = z.object({
  namaMenu: z
    .string()
    .trim()
    .min(1, 'Nama menu wajib diisi.')
    .max(100, 'Nama menu maksimal 100 karakter.'),
  kategori: kategoriSchema,
  harga: z.coerce
    .number({ invalid_type_error: 'Harga harus berupa angka.' })
    .positive('Harga harus lebih dari 0.')
    .max(9_999_999_999.99, 'Harga terlalu besar.'),
  fotoUrl: z
    .union([z.string().trim(), z.literal(''), z.null()])
    .optional()
    .refine(
      (value) =>
        !value ||
        value.startsWith('/') ||
        value.startsWith('http://') ||
        value.startsWith('https://'),
      'URL foto harus diawali /, http://, atau https://.'
    ),
  isActive: z.boolean().optional()
});

export const menuUpdateSchema = menuCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Tidak ada data yang diubah.'
  });

export const cashierCreateSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(1, 'Nama wajib diisi.')
    .max(100, 'Nama maksimal 100 karakter.'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9._]{3,50}$/,
      'Username 3–50 karakter, hanya huruf kecil, angka, titik, atau garis bawah.'
    ),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter.')
    .max(72, 'Password maksimal 72 karakter.'),
  isActive: z.boolean().optional()
});

export const cashierUpdateSchema = z
  .object({
    nama: z
      .string()
      .trim()
      .min(1, 'Nama wajib diisi.')
      .max(100, 'Nama maksimal 100 karakter.')
      .optional(),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9._]{3,50}$/,
        'Username 3–50 karakter, hanya huruf kecil, angka, titik, atau garis bawah.'
      )
      .optional(),
    password: z
      .union([z.string().min(8, 'Password minimal 8 karakter.').max(72, 'Password maksimal 72 karakter.'), z.literal('')])
      .optional(),
    isActive: z.boolean().optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Tidak ada data yang diubah.'
  });
