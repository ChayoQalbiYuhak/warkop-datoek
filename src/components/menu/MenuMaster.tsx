'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PlusIcon, SearchIcon, SearchXIcon, ZapIcon } from 'lucide-react';
import { CategoryTabs } from '@/components/ui/CategoryTabs';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { MenuFormModal } from '@/components/menu/MenuFormModal';
import { MenuTable } from '@/components/menu/MenuTable';
import { forceLogoutAndRedirect } from '@/lib/client-auth';
import { MENU_CATEGORIES, type MenuCategory, type MenuItem, type MenuPayload } from '@/types';

type CategoryFilter = 'Semua' | MenuCategory;

const categoryOptions: CategoryFilter[] = ['Semua', ...MENU_CATEGORIES];

export function MenuMaster() {
  const router = useRouter();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [toDeactivate, setToDeactivate] = useState<MenuItem | null>(null);
  const [toDelete, setToDelete] = useState<MenuItem | null>(null);

  const loadMenu = useCallback(async () => {
    try {
      const response = await fetch('/api/menu', { cache: 'no-store' });
      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message ?? 'Gagal memuat menu.');
      setMenu(result.data ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal memuat menu.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadMenu();
  }, [loadMenu]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return menu.filter(
      (item) =>
        (category === 'Semua' || item.kategori === category) &&
        item.namaMenu.toLowerCase().includes(keyword)
    );
  }, [menu, query, category]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleSave = async (payload: MenuPayload) => {
    const response = await fetch(editing ? `/api/menu/${editing.id}` : '/api/menu', {
      method: editing ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.message ?? 'Gagal menyimpan menu.');
    }

    const saved = result.data as MenuItem;
    setMenu((previous) =>
      editing ? previous.map((item) => (item.id === saved.id ? saved : item)) : [...previous, saved]
    );
    toast.success(editing ? 'Menu berhasil diperbarui' : 'Menu baru ditambahkan', {
      description: saved.namaMenu
    });
    setFormOpen(false);
    setEditing(null);
  };

  const updateActive = async (item: MenuItem, isActive: boolean) => {
    try {
      const response = await fetch(`/api/menu/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      });
      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message ?? 'Gagal mengubah status menu.');

      const saved = result.data as MenuItem;
      setMenu((previous) => previous.map((row) => (row.id === saved.id ? saved : row)));
      toast.success(
        isActive ? `${saved.namaMenu} kembali tersedia` : `${saved.namaMenu} dinonaktifkan`,
        { description: isActive ? 'Menu tampil lagi di layar kasir.' : 'Data menu tetap tersimpan.' }
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal mengubah status menu.');
    }
  };

  const handleToggle = (item: MenuItem) => {
    if (item.isActive) {
      setToDeactivate(item);
      return;
    }
    void updateActive(item, true);
  };

  const handleDelete = async () => {
    if (!toDelete) return;

    const target = toDelete;
    try {
      const response = await fetch(`/api/menu/${target.id}`, { method: 'DELETE' });
      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message ?? 'Gagal menghapus menu.');
      }

      setMenu((previous) => previous.filter((item) => item.id !== target.id));
      setToDelete(null);
      toast.success('Menu dihapus', {
        description: `${target.namaMenu} dihapus dari daftar. Riwayat transaksi tetap aman.`
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal menghapus menu.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl bg-info-soft px-4 py-3 text-info">
        <ZapIcon className="size-5 shrink-0" aria-hidden />
        <p className="text-sm font-semibold">Perubahan langsung tampil di layar kasir.</p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex h-12 flex-1 items-center gap-3 rounded-full bg-white px-5 shadow-soft focus-within:ring-2 focus-within:ring-brand/30 lg:max-w-sm">
          <SearchIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama menu"
            aria-label="Cari nama menu"
            className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-ink-soft/70"
          />
        </div>
        <div className="min-w-0 flex-1">
          <CategoryTabs
            options={categoryOptions}
            value={category}
            onChange={setCategory}
            layoutId="menu-category"
          />
        </div>
        <Button
          onClick={openAdd}
          icon={<PlusIcon className="size-4" />}
          className="self-start lg:self-auto"
        >
          Tambah Menu
        </Button>
      </div>

      <section aria-label="Daftar menu" className="overflow-hidden rounded-[28px] bg-white p-2 shadow-card">
        {loading ? (
          <div className="space-y-3 p-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="size-14 shrink-0" />
                <Skeleton className="h-4 flex-1 rounded-full" />
                <Skeleton className="hidden h-4 w-24 rounded-full md:block" />
                <Skeleton className="hidden h-7 w-12 rounded-full md:block" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchXIcon}
            title={menu.length === 0 ? 'Belum ada menu' : 'Menu tidak ditemukan'}
            description={
              menu.length === 0
                ? 'Tambahkan menu pertama agar bisa dijual di kasir.'
                : 'Coba kata kunci lain atau pilih kategori Semua.'
            }
            action={
              <Button onClick={openAdd} icon={<PlusIcon className="size-4" />}>
                Tambah Menu
              </Button>
            }
          />
        ) : (
          <MenuTable
            items={filtered}
            onToggle={handleToggle}
            onEdit={(item) => {
              setEditing(item);
              setFormOpen(true);
            }}
            onDelete={setToDelete}
          />
        )}
      </section>

      <MenuFormModal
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
        title="Nonaktifkan menu ini?"
        description={`"${toDeactivate?.namaMenu ?? ''}" tidak akan tampil di layar kasir. Data menu tetap tersimpan dan bisa diaktifkan kembali.`}
        confirmLabel="Ya, Nonaktifkan"
        onCancel={() => setToDeactivate(null)}
        onConfirm={async () => {
          if (toDeactivate) {
            await updateActive(toDeactivate, false);
          }
          setToDeactivate(null);
        }}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus menu ini?"
        description={`"${toDelete?.namaMenu ?? ''}" akan dihapus dari daftar menu dan layar kasir. Riwayat transaksi yang sudah ada tetap aman karena tersimpan sebagai snapshot.`}
        confirmLabel="Ya, Hapus"
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
