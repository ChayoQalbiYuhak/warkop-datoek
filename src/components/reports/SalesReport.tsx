'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { InfoIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import { CashierRecap } from '@/components/reports/CashierRecap';
import { DailyBreakdown } from '@/components/reports/DailyBreakdown';
import { ReportSummary } from '@/components/reports/ReportSummary';
import { ReportToolbar, type ReportPreset } from '@/components/reports/ReportToolbar';
import { TopMenus } from '@/components/reports/TopMenus';
import { forceLogoutAndRedirect } from '@/lib/client-auth';
import { formatRupiah } from '@/utils/currency';
import {
  addDaysInput,
  formatDateRange,
  formatDateTime,
  startOfMonthInput,
  todayInputValue
} from '@/utils/date';
import type { SalesReport } from '@/types';

export function SalesReport() {
  const router = useRouter();
  const [from, setFrom] = useState(() => todayInputValue());
  const [to, setTo] = useState(() => todayInputValue());
  const [preset, setPreset] = useState<ReportPreset>('today');
  const [report, setReport] = useState<SalesReport | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      if (!from || !to || from > to) {
        if (!signal?.aborted) setLoading(false);
        return;
      }

      try {
        const params = new URLSearchParams({ from, to });
        const response = await fetch(`/api/laporan?${params.toString()}`, {
          cache: 'no-store',
          signal
        });

        if (response.status === 401) {
          await forceLogoutAndRedirect(router);
          return;
        }

        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(result.message ?? 'Gagal memuat laporan penjualan.');
        }

        setReport(result.data as SalesReport);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        toast.error(
          error instanceof Error ? error.message : 'Gagal memuat laporan penjualan.'
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [from, to, router]
  );

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => void load(controller.signal), 200);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load]);

  const applyPreset = (next: Exclude<ReportPreset, 'custom'>) => {
    const today = todayInputValue();
    setPreset(next);

    if (next === 'today') {
      setFrom(today);
      setTo(today);
      return;
    }

    if (next === 'week') {
      setFrom(addDaysInput(today, -6));
      setTo(today);
      return;
    }

    setFrom(startOfMonthInput());
    setTo(today);
  };

  const handleFrom = (value: string) => {
    if (!value) return;
    setPreset('custom');
    setFrom(value);
    if (value > to) setTo(value);
  };

  const handleTo = (value: string) => {
    if (!value) return;
    setPreset('custom');
    setTo(value);
    if (value < from) setFrom(value);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl bg-info-soft px-4 py-3 text-info print:hidden">
        <InfoIcon className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p className="text-sm font-semibold">
          Cocokkan total Tunai dengan uang laci dan total QRIS dengan mutasi rekening saat tutup
          buku shift.
        </p>
      </div>

      <ReportToolbar
        preset={preset}
        from={from}
        to={to}
        maxDate={todayInputValue()}
        onPreset={applyPreset}
        onFrom={handleFrom}
        onTo={handleTo}
        onPrint={() => window.print()}
      />

      <div className="print-report space-y-6">
        <div className="hidden items-start justify-between border-b-2 border-ink pb-4 print:flex">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="Warkop Datoek" className="h-14 w-auto" />
            <div>
              <p className="text-lg font-extrabold">Warkop Datoek</p>
              <p className="text-xs text-ink-soft">
                Jl. Kampuang Lalang, Kuranji · Kota Padang
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-base font-extrabold">Laporan Penjualan</p>
            <p className="text-xs font-semibold">
              {formatDateRange(report?.from ?? from, report?.to ?? to)}
            </p>
            {report && (
              <p className="mt-1 text-[10px] text-ink-soft">
                Dicetak {formatDateTime(report.generatedAt)}
              </p>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-[170px] rounded-3xl" />
              ))}
            </div>
            <div className="grid gap-6 xl:grid-cols-3">
              <Skeleton className="h-[380px] rounded-[28px] xl:col-span-2" />
              <div className="space-y-6">
                <Skeleton className="h-[220px] rounded-[28px]" />
                <Skeleton className="h-[220px] rounded-[28px]" />
              </div>
            </div>
          </div>
        ) : report ? (
          <>
            <ReportSummary report={report} />

            <div className="grid items-start gap-6 xl:grid-cols-3">
              <div className="min-w-0 xl:col-span-2">
                <DailyBreakdown days={report.days} />
              </div>
              <div className="space-y-6">
                <CashierRecap cashiers={report.cashiers} />
                <TopMenus items={report.topMenus} />
              </div>
            </div>

            <div className="rounded-[28px] bg-white p-5 shadow-card print:shadow-none sm:p-6">
              <h2 className="text-lg font-extrabold">Ringkasan Tutup Buku</h2>
              <p className="text-sm text-ink-soft">
                Angka di bawah dapat dipakai untuk mencocokkan kas fisik dan saldo QRIS.
              </p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-success-soft p-4">
                  <dt className="text-sm font-semibold text-success">Uang laci (Tunai)</dt>
                  <dd className="mt-1 text-2xl font-extrabold tabular-nums text-success">
                    {formatRupiah(report.cash.total)}
                  </dd>
                </div>
                <div className="rounded-2xl bg-info-soft p-4">
                  <dt className="text-sm font-semibold text-info">Masuk rekening (QRIS)</dt>
                  <dd className="mt-1 text-2xl font-extrabold tabular-nums text-info">
                    {formatRupiah(report.qris.total)}
                  </dd>
                </div>
                <div className="rounded-2xl bg-cream p-4">
                  <dt className="text-sm font-semibold text-ink-soft">Total omzet</dt>
                  <dd className="mt-1 text-2xl font-extrabold tabular-nums">
                    {formatRupiah(report.totalOmzet)}
                  </dd>
                </div>
              </dl>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
