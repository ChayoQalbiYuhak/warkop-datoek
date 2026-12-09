'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PlusIcon, SearchIcon, SearchXIcon, ShieldCheckIcon, UsersIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { CashierFormModal } from '@/components/users/CashierFormModal';
import { CashierTable } from '@/components/users/CashierTable';
import { forceLogoutAndRedirect } from '@/lib/client-auth';
import type { CashierAccount, CashierPayload } from '@/types';

export function CashierAccounts() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<CashierAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CashierAccount | null>(null);
  const [toDeactivate, setToDeactivate] = useState<CashierAccount | null>(null);

  const loadAccounts = useCallback(async () => {
    try {
      const response = await fetch('/api/users', { cache: 'no-store' });
      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message ?? 'Gagal memuat akun kasir.');
      setAccounts(result.data ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal memuat akun kasir.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return accounts.filter(
      (account) =>
        account.nama.toLowerCase().includes(keyword) ||
        account.username.toLowerCase().includes(keyword)
    );
  }, [accounts, query]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleSave = async (payload: CashierPayload) => {
    const response = await fetch(editing ? `/api/users/${editing.id}` : '/api/users', {
      method: editing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.message ?? 'Gagal menyimpan akun kasir.');
    }

    const saved = result.data as CashierAccount;
    setAccounts((previous) =>
      editing
        ? previous.map((account) => (account.id === saved.id ? saved : account))
        : [...previous, saved]
    );
    toast.success(editing ? 'Akun kasir diperbarui' : 'Akun kasir dibuat', {
      description: `${saved.nama} (@${saved.username})`
    });
    setFormOpen(false);
    setEditing(null);
  };

  const updateActive = async (account: CashierAccount, isActive: boolean) => {
    try {
      const response = await fetch(`/api/users/${account.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      });
      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message ?? 'Gagal mengubah status akun.');

      const saved = result.data as CashierAccount;
      setAccounts((previous) =>
        previous.map((row) => (row.id === saved.id ? saved : row))
      );
      toast.success(
        isActive ? `Akun ${saved.nama} diaktifkan` : `Akun ${saved.nama} dinonaktifkan`,
        {
          description: isActive
            ? 'Kasir dapat login kembali.'
            : 'Kasir tidak bisa login, tetapi riwayat transaksinya tetap tersimpan.'
        }
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal mengubah status akun.');
    }
  };

  const handleToggle = (account: CashierAccount) => {
    if (account.isActive) {
      setToDeactivate(account);
      return;
    }
    void updateActive(account, true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl bg-success-soft px-4 py-3 text-success">
        <ShieldCheckIcon className="size-5 shrink-0" aria-hidden />
        <p className="text-sm font-semibold">
          Akun yang dinonaktifkan tidak bisa login, tetapi riwayat transaksinya tetap utuh.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-12 flex-1 items-center gap-3 rounded-full bg-white px-5 shadow-soft focus-within:ring-2 focus-within:ring-brand/30 sm:max-w-sm">
          <SearchIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau username"
            aria-label="Cari nama atau username kasir"
            className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-ink-soft/70"
          />
        </div>
        <Button
          onClick={openAdd}
          icon={<PlusIcon className="size-4" />}
          className="self-start sm:ml-auto sm:self-auto"
        >
          Tambah Akun
        </Button>
      </div>

      <section
        aria-label="Daftar akun kasir"
        className="overflow-hidden rounded-[28px] bg-white p-2 shadow-card"
      >
        {loading ? (
          <div className="space-y-3 p-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <Skeleton className="h-4 flex-1 rounded-full" />
                <Skeleton className="hidden h-4 w-24 rounded-full md:block" />
                <Skeleton className="hidden h-7 w-12 rounded-full md:block" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={query ? SearchXIcon : UsersIcon}
            title={accounts.length === 0 ? 'Belum ada akun kasir' : 'Akun tidak ditemukan'}
            description={
              accounts.length === 0
                ? 'Tambahkan akun kasir pertama agar barista bisa mulai mencatat pesanan.'
                : 'Coba kata kunci lain.'
            }
            action={
              accounts.length === 0 ? (
                <Button onClick={openAdd} icon={<PlusIcon className="size-4" />}>
                  Tambah Akun
                </Button>
              ) : undefined
            }
          />
        ) : (
          <CashierTable
            items={filtered}
            onToggle={handleToggle}
            onEdit={(account) => {
              setEditing(account);
              setFormOpen(true);
            }}
          />
        )}
      </section>

      <CashierFormModal
        open={formOpen}
        initial={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={!!toDeactivate}
        title="Nonaktifkan akun kasir?"
        description={`${toDeactivate?.nama ?? ''} tidak akan bisa login. Riwayat transaksinya tetap tersimpan dan akun bisa diaktifkan kembali.`}
        confirmLabel="Ya, Nonaktifkan"
        onCancel={() => setToDeactivate(null)}
        onConfirm={async () => {
          if (toDeactivate) {
            await updateActive(toDeactivate, false);
          }
          setToDeactivate(null);
        }}
      />
    </div>
  );
}
