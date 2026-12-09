'use client';

import React, { useEffect, useState, type FormEvent } from 'react';
import { AlertCircleIcon, EyeIcon, EyeOffIcon, LockIcon, UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/TextField';
import { Toggle } from '@/components/ui/Toggle';
import type { CashierAccount, CashierPayload } from '@/types';

interface CashierFormModalProps {
  open: boolean;
  initial: CashierAccount | null;
  onClose: () => void;
  onSave: (payload: CashierPayload) => Promise<void>;
}

export function CashierFormModal({ open, initial, onClose, onSave }: CashierFormModalProps) {
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ nama?: string; username?: string; password?: string }>({});
  const [generalError, setGeneralError] = useState('');
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(initial);

  useEffect(() => {
    if (open) {
      setNama(initial?.nama ?? '');
      setUsername(initial?.username ?? '');
      setPassword('');
      setIsActive(initial?.isActive ?? true);
      setShowPassword(false);
      setErrors({});
      setGeneralError('');
      setSaving(false);
    }
  }, [open, initial]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: { nama?: string; username?: string; password?: string } = {};
    if (!nama.trim()) nextErrors.nama = 'Nama wajib diisi.';
    if (!/^[a-z0-9._]{3,50}$/.test(username.trim())) {
      nextErrors.username =
        'Username 3–50 karakter, hanya huruf kecil, angka, titik, atau garis bawah.';
    }
    if (!isEditing && password.length < 8) {
      nextErrors.password = 'Password minimal 8 karakter.';
    } else if (isEditing && password.length > 0 && password.length < 8) {
      nextErrors.password = 'Password minimal 8 karakter.';
    }

    setErrors(nextErrors);
    setGeneralError('');
    if (Object.keys(nextErrors).length > 0) return;

    try {
      setSaving(true);
      await onSave({
        nama: nama.trim(),
        username: username.trim(),
        password: password || undefined,
        isActive
      });
    } catch (error) {
      setGeneralError(error instanceof Error ? error.message : 'Gagal menyimpan akun.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Akun Kasir' : 'Tambah Akun Kasir'}
      description="Akun ini dipakai kasir untuk masuk dan mencatat transaksi."
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5 px-6 pb-6 pt-3">
        {generalError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-brand-soft px-4 py-3 text-sm font-semibold text-brand"
          >
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{generalError}</span>
          </div>
        )}

        <TextField
          label="Nama Lengkap"
          value={nama}
          onChange={(event) => setNama(event.target.value)}
          leading={<UserIcon className="size-4" />}
          placeholder="Contoh: Rina Wulandari"
          error={errors.nama}
        />

        <TextField
          label="Username"
          value={username}
          onChange={(event) => setUsername(event.target.value.toLowerCase())}
          placeholder="Contoh: rina"
          autoComplete="off"
          hint="Dipakai untuk login. Huruf kecil, angka, titik, atau garis bawah."
          error={errors.username}
        />

        <TextField
          label={isEditing ? 'Password Baru (opsional)' : 'Password'}
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          leading={<LockIcon className="size-4" />}
          autoComplete="new-password"
          placeholder={isEditing ? 'Kosongkan jika tidak diubah' : 'Minimal 8 karakter'}
          hint={isEditing ? 'Isi hanya jika ingin mengganti password akun ini.' : undefined}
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

        <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Status Akun</p>
            <p className="text-xs text-ink-soft">
              {isActive ? 'Kasir dapat login ke aplikasi' : 'Kasir tidak dapat login'}
            </p>
          </div>
          <Toggle checked={isActive} onChange={setIsActive} label="Status akun kasir" />
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" size="lg" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" size="lg" loading={saving} className="flex-1">
            Simpan Akun
          </Button>
        </div>
      </form>
    </Modal>
  );
}
