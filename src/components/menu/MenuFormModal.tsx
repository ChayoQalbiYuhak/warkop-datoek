'use client';

import React, { useEffect, useState, type FormEvent } from 'react';
import { AlertCircleIcon, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/TextField';
import { Toggle } from '@/components/ui/Toggle';
import { MENU_CATEGORIES, type MenuCategory, type MenuItem, type MenuPayload } from '@/types';
import { formatNumber, parseDigits } from '@/utils/currency';

interface MenuFormModalProps {
  open: boolean;
  initial: MenuItem | null;
  onClose: () => void;
  onSave: (payload: MenuPayload) => Promise<void>;
}

export function MenuFormModal({ open, initial, onClose, onSave }: MenuFormModalProps) {
  const [namaMenu, setNamaMenu] = useState('');
  const [kategori, setKategori] = useState<MenuCategory>('Kopi');
  const [harga, setHarga] = useState(0);
  const [fotoUrl, setFotoUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<{ namaMenu?: string; harga?: string }>({});
  const [generalError, setGeneralError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setNamaMenu(initial?.namaMenu ?? '');
      setKategori(initial?.kategori ?? 'Kopi');
      setHarga(initial?.harga ?? 0);
      setFotoUrl(initial?.fotoUrl ?? '');
      setIsActive(initial?.isActive ?? true);
      setErrors({});
      setGeneralError('');
      setSaving(false);
    }
  }, [open, initial]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: { namaMenu?: string; harga?: string } = {};
    if (!namaMenu.trim()) nextErrors.namaMenu = 'Nama menu wajib diisi.';
    if (harga <= 0) nextErrors.harga = 'Harga harus lebih dari 0.';
    setErrors(nextErrors);
    setGeneralError('');

    if (Object.keys(nextErrors).length > 0) return;

    try {
      setSaving(true);
      await onSave({
        namaMenu: namaMenu.trim(),
        kategori,
        harga,
        fotoUrl: fotoUrl.trim() || null,
        isActive
      });
    } catch (error) {
      setGeneralError(error instanceof Error ? error.message : 'Gagal menyimpan menu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Menu' : 'Tambah Menu'}
      description="Perubahan langsung tampil di layar kasir."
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

        <div className="flex items-center gap-4">
          <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-cream text-ink-soft">
            {fotoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fotoUrl} alt="Pratinjau foto menu" className="size-full object-cover" />
            ) : (
              <ImageIcon className="size-7" aria-hidden />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Foto Menu</p>
            <p className="mt-1 text-xs text-ink-soft">
              Gunakan foto bawaan (mis. <span className="font-mono">/img/menu/kopi-susu.jpg</span>)
              atau URL gambar. Kosongkan untuk memakai ikon default.
            </p>
          </div>
        </div>

        <TextField
          label="URL Foto (opsional)"
          value={fotoUrl}
          onChange={(event) => setFotoUrl(event.target.value)}
          placeholder="/img/menu/kopi-susu.jpg"
        />

        <TextField
          label="Nama Menu"
          value={namaMenu}
          onChange={(event) => setNamaMenu(event.target.value)}
          placeholder="Contoh: Kopi Susu"
          error={errors.namaMenu}
        />

        <fieldset>
          <legend className="mb-2 block text-sm font-semibold">Kategori</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MENU_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={kategori === category}
                onClick={() => setKategori(category)}
                className={`h-11 rounded-full text-sm font-semibold transition-colors duration-150 ${
                  kategori === category ? 'bg-brand text-white' : 'bg-cream text-ink-soft hover:text-ink'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </fieldset>

        <TextField
          label="Harga"
          inputMode="numeric"
          value={harga ? formatNumber(harga) : ''}
          onChange={(event) => setHarga(parseDigits(event.target.value))}
          placeholder="0"
          leading={<span className="font-semibold">Rp</span>}
          error={errors.harga}
        />

        <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Status Tersedia</p>
            <p className="text-xs text-ink-soft">
              {isActive ? 'Bisa dipesan di kasir' : 'Tampil sebagai "Nonaktif" di kasir'}
            </p>
          </div>
          <Toggle checked={isActive} onChange={setIsActive} label="Status tersedia" />
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" size="lg" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" size="lg" loading={saving} className="flex-1">
            Simpan Menu
          </Button>
        </div>
      </form>
    </Modal>
  );
}
