'use client';

import React, { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  BoxesIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  PlusIcon,
  SparklesIcon,
  TruckIcon
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { TextField } from '@/components/ui/TextField';
import { NotePresetChips } from '@/components/stock/NotePresetChips';
import { StockNoteRow } from '@/components/stock/StockNoteRow';
import { forceLogoutAndRedirect } from '@/lib/client-auth';
import { formatRelative } from '@/utils/date';
import type { Role, StockNoteRecord } from '@/types';

interface StockNotesProps {
  role: Role;
}

export function StockNotes({ role }: StockNotesProps) {
  const router = useRouter();
  const isOwner = role === 'owner';

  const [notes, setNotes] = useState<StockNoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [namaBahan, setNamaBahan] = useState('');
  const [catatan, setCatatan] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toValidate, setToValidate] = useState<StockNoteRecord | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/stok', { cache: 'no-store' });
      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message ?? 'Gagal memuat catatan stok.');
      }

      setNotes(result.data ?? []);
    } catch (loadError) {
      toast.error(
        loadError instanceof Error ? loadError.message : 'Gagal memuat catatan stok.'
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const pending = useMemo(
    () => notes.filter((note) => note.status === 'perlu_dibeli'),
    [notes]
  );
  const purchased = useMemo(
    () => notes.filter((note) => note.status === 'sudah_dibeli'),
    [notes]
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!namaBahan.trim()) {
      setError('Tulis nama bahan dulu.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/stok', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ namaBahan: namaBahan.trim(), catatan: catatan.trim() })
      });

      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message ?? 'Gagal menyimpan catatan stok.');
      }

      const saved = result.data as StockNoteRecord;
      setNotes((previous) => [saved, ...previous]);
      setNamaBahan('');
      setCatatan('');
      toast.success('Catatan stok tersimpan', {
        description: `${saved.namaBahan} diteruskan ke owner.`
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Gagal menyimpan catatan stok.');
    } finally {
      setSaving(false);
    }
  };

  const handleValidate = async () => {
    if (!toValidate) return;

    const target = toValidate;
    try {
      const response = await fetch(`/api/stok/${target.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'sudah_dibeli' })
      });

      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(result.message ?? 'Gagal memvalidasi catatan stok.');
        return;
      }

      const saved = result.data as StockNoteRecord;
      setNotes((previous) => previous.map((note) => (note.id === saved.id ? saved : note)));
      setToValidate(null);
      toast.success('Stok ditandai sudah dibeli', { description: saved.namaBahan });
    } catch {
      toast.error('Gagal memvalidasi catatan stok. Periksa koneksi lalu coba lagi.');
    }
  };

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        {isOwner ? (
          <aside className="rounded-[28px] bg-white p-6 shadow-card lg:sticky lg:top-[104px]">
            <span className="grid size-12 place-items-center rounded-2xl bg-warning-soft text-warning">
              <ClipboardListIcon className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">Daftar belanja</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Catatan dari kasir muncul di sini. Tandai bahan yang sudah dibeli agar daftar tetap
              rapi.
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-warning-soft p-4">
                <dt className="text-xs font-semibold text-warning">Perlu dibeli</dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-warning">
                  {pending.length}
                </dd>
              </div>
              <div className="rounded-2xl bg-success-soft p-4">
                <dt className="text-xs font-semibold text-success">Sudah dibeli</dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-success">
                  {purchased.length}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-start gap-3 rounded-2xl bg-cream px-4 py-3 text-sm text-ink-soft">
              <TruckIcon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
              <p>Hanya owner yang dapat memvalidasi status pembelian bahan.</p>
            </div>
          </aside>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[28px] bg-white p-6 shadow-card lg:sticky lg:top-[104px]"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
              <BoxesIcon className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">Catat bahan yang menipis</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Owner akan melihat catatan ini dan membelinya.
            </p>

            <div className="mt-5 space-y-5">
              <TextField
                label="Nama Bahan"
                value={namaBahan}
                onChange={(event) => {
                  setNamaBahan(event.target.value);
                  if (error) setError('');
                }}
                placeholder="Contoh: Gula pasir"
                maxLength={100}
                error={error}
              />

              <div>
                <TextField
                  label="Keterangan (opsional)"
                  value={catatan}
                  onChange={(event) => setCatatan(event.target.value)}
                  placeholder="Contoh: tinggal sedikit"
                  maxLength={500}
                />
                <NotePresetChips value={catatan} onPick={setCatatan} />
              </div>

              <Button
                type="submit"
                size="lg"
                loading={saving}
                icon={<PlusIcon className="size-5" />}
                className="w-full"
              >
                Catat Bahan
              </Button>
            </div>
          </form>
        )}

        <section aria-labelledby="perlu-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="perlu-heading" className="text-lg font-extrabold">
              Perlu dibeli <span className="text-ink-soft">({pending.length})</span>
            </h2>
            {!loading && pending.length > 0 && (
              <p className="text-sm text-ink-soft">Diurutkan dari catatan terbaru</p>
            )}
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-soft">
                  <Skeleton className="size-6 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-40 rounded-full" />
                    <Skeleton className="h-3 w-56 rounded-full" />
                  </div>
                  <Skeleton className="h-10 w-40 rounded-full" />
                </div>
              ))}
            </div>
          ) : pending.length === 0 ? (
            <div className="mt-4 rounded-[28px] bg-white shadow-soft">
              <EmptyState
                tone="success"
                icon={SparklesIcon}
                title="Stok aman semua"
                description={
                  isOwner
                    ? 'Belum ada bahan yang perlu dibeli. Catatan baru dari kasir akan muncul di sini.'
                    : 'Belum ada bahan yang perlu dibeli. Catat di form jika ada yang mulai menipis.'
                }
              />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              <AnimatePresence initial={false}>
                {pending.map((item) => (
                  <StockNoteRow
                    key={item.id}
                    item={item}
                    canValidate={isOwner}
                    onValidate={setToValidate}
                  />
                ))}
              </AnimatePresence>
            </ul>
          )}

          {purchased.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-bold text-ink-soft">
                Sudah dibeli ({purchased.length})
              </h3>
              <ul className="mt-3 space-y-1">
                {purchased.map((item) => (
                  <li key={item.id} className="flex items-start gap-3 rounded-2xl px-4 py-3">
                    <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-ink-soft line-through decoration-ink-soft/40">
                        {item.namaBahan}
                      </span>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {item.divalidasiOleh
                          ? `Dibeli oleh ${item.divalidasiOleh.nama}`
                          : 'Sudah dibeli'}
                        {item.divalidasiPada ? ` · ${formatRelative(item.divalidasiPada)}` : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={!!toValidate}
        title="Tandai sudah dibeli?"
        description={`"${toValidate?.namaBahan ?? ''}" akan dipindahkan ke daftar sudah dibeli.`}
        confirmLabel="Ya, Sudah Dibeli"
        onCancel={() => setToValidate(null)}
        onConfirm={handleValidate}
      />
    </>
  );
}
