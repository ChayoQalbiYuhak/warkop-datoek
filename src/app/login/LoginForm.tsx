'use client';

import React, { useState, type FormEvent } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AlertCircleIcon, EyeIcon, EyeOffIcon, LockIcon, UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { TextField } from '@/components/ui/TextField';
import type { Role } from '@/types';

interface LoginResponse {
  user: {
    id: string;
    nama: string;
    username: string;
    role: Role;
  };
}

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: { username?: string; password?: string } = {};
    if (!username.trim()) nextErrors.username = 'Username wajib diisi.';
    if (!password) nextErrors.password = 'Password wajib diisi.';
    setErrors(nextErrors);
    setFormError('');

    if (Object.keys(nextErrors).length > 0) return;

    try {
      setLoading(true);
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });

      const result = (await response.json().catch(() => ({}))) as Partial<LoginResponse> & {
        message?: string;
      };

      if (!response.ok || !result.user) {
        setFormError(result.message ?? 'Login gagal. Periksa kembali data Anda.');
        return;
      }

      toast.success(`Selamat datang, ${result.user.nama.split(' ')[0]}!`);
      router.replace(result.user.role === 'owner' ? '/master-menu' : '/kasir');
      router.refresh();
    } catch {
      setFormError('Tidak dapat menghubungi server. Periksa koneksi Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-cream text-ink">
      <div className="relative hidden p-4 lg:block lg:w-1/2">
        <div className="relative h-full min-h-[600px] overflow-hidden rounded-[32px]">
          <Image
            src="/img/login-photo.jpg"
            alt="Suasana meja kopi di Warkop Datoek"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-ink/20" aria-hidden />
          <div className="absolute inset-x-6 bottom-6 rounded-3xl bg-white/95 p-6 shadow-lift backdrop-blur">
            <p className="text-xl font-extrabold leading-snug">Kopi tetap hangat, antrean tetap lancar.</p>
            <p className="mt-2 text-sm text-ink-soft">
              Kasir dan catatan stok Warkop Datoek dalam satu aplikasi — cepat, rapi, dan mudah
              dipakai siapa saja.
            </p>
          </div>
        </div>
      </div>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <Logo className="mx-auto w-full max-w-[280px] rounded-3xl p-4 shadow-card" />
          <h1 className="mt-8 text-center text-2xl font-extrabold tracking-tight">
            Selamat datang kembali
          </h1>
          <p className="mt-1 text-center text-ink-soft">Masuk untuk mulai shift hari ini.</p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 space-y-5 rounded-[28px] bg-white p-6 shadow-card"
          >
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl bg-brand-soft px-4 py-3 text-sm font-semibold text-brand"
              >
                <AlertCircleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>{formError}</span>
              </div>
            )}

            <TextField
              label="Username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              leading={<UserIcon className="size-4" />}
              autoComplete="username"
              placeholder="Masukkan username"
              error={errors.username}
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              leading={<LockIcon className="size-4" />}
              autoComplete="current-password"
              placeholder="Masukkan password"
              error={errors.password}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="-mr-2 grid size-10 place-items-center rounded-full text-ink-soft hover:text-ink"
                >
                  {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </button>
              }
            />

            <Button type="submit" size="lg" loading={loading} className="w-full">
              Masuk
            </Button>
            <p className="text-center text-xs text-ink-soft">
              Gunakan akun yang diberikan oleh owner warkop.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
