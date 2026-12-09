'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CalendarIcon, ReceiptTextIcon, SearchIcon, SearchXIcon } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { TransactionDetailModal } from '@/components/transactions/TransactionDetailModal';
import { TransactionTable } from '@/components/transactions/TransactionTable';
import { forceLogoutAndRedirect } from '@/lib/client-auth';
import { todayInputValue } from '@/utils/date';
import type { TransactionRecord } from '@/types';

export function TransactionHistory() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(() => todayInputValue());
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<TransactionRecord | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const params = new URLSearchParams();
        if (date) params.set('date', date);
        if (query.trim()) params.set('q', query.trim());

        const response = await fetch(`/api/transaksi?${params.toString()}`, {
          cache: 'no-store',
          signal
        });

        if (response.status === 401) {
          await forceLogoutAndRedirect(router);
          return;
        }

        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(result.message ?? 'Gagal memuat riwayat transaksi.');
        }

        setTransactions(result.data ?? []);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        toast.error(
          error instanceof Error ? error.message : 'Gagal memuat riwayat transaksi.'
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [date, query, router]
  );

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => void load(controller.signal), 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load]);

  const emptyTitle = query
    ? 'Transaksi tidak ditemukan'
    : date
      ? 'Belum ada transaksi'
      : 'Riwayat masih kosong';

  const emptyDescription = query
    ? `Tidak ada transaksi yang cocok dengan "${query}".`
    : date
      ? 'Belum ada transaksi tercatat pada tanggal ini. Pilih tanggal lain atau tekan Semua.'
      : 'Transaksi yang disimpan dari layar kasir akan muncul di sini.';

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-12 items-center gap-2 rounded-full bg-white px-4 shadow-soft">
            <CalendarIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
            <span className="sr-only">Tanggal transaksi</span>
            <input
              type="date"
              value={date}
              max={todayInputValue()}
              onChange={(event) => setDate(event.target.value)}
              aria-label="Tanggal transaksi"
              className="bg-transparent text-sm font-semibold outline-none"
            />
          </label>

          <button
            type="button"
            onClick={() => setDate(todayInputValue())}
            className={`h-12 rounded-full px-4 text-sm font-semibold transition-colors ${
              date === todayInputValue()
                ? 'bg-ink text-white'
                : 'bg-white text-ink-soft shadow-soft hover:text-ink'
            }`}
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={() => setDate('')}
            className={`h-12 rounded-full px-4 text-sm font-semibold transition-colors ${
              !date ? 'bg-ink text-white' : 'bg-white text-ink-soft shadow-soft hover:text-ink'
            }`}
          >
            Semua
          </button>
        </div>

        <div className="flex h-12 flex-1 items-center gap-3 rounded-full bg-white px-5 shadow-soft focus-within:ring-2 focus-within:ring-brand/30 lg:ml-auto lg:max-w-sm">
          <SearchIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kode, kasir, atau menu"
            aria-label="Cari transaksi"
            className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-ink-soft/70"
          />
        </div>
      </div>

      <section
        aria-label="Daftar transaksi"
        className="overflow-hidden rounded-[28px] bg-white p-2 shadow-card"
      >
        <div className="flex items-baseline justify-between px-4 pb-2 pt-3">
          <h2 className="text-lg font-extrabold">Daftar Transaksi</h2>
          <p className="text-sm text-ink-soft">
            {loading ? 'Memuat…' : `${transactions.length} transaksi`}
          </p>
        </div>

        {loading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <Skeleton className="h-4 w-36 rounded-full" />
                <Skeleton className="hidden h-4 w-20 rounded-full sm:block" />
                <Skeleton className="hidden h-4 flex-1 rounded-full md:block" />
                <Skeleton className="h-4 w-24 rounded-full" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={query ? SearchXIcon : ReceiptTextIcon}
            title={emptyTitle}
            description={emptyDescription}
          />
        ) : (
          <TransactionTable items={transactions} onOpen={setSelected} />
        )}
      </section>

      <TransactionDetailModal transaction={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
