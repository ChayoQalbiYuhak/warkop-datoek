import React from 'react';
import { UserIcon } from 'lucide-react';
import { formatRupiah } from '@/utils/currency';
import type { ReportCashierBucket } from '@/types';

function initials(nama: string) {
  return nama
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function CashierRecap({ cashiers }: { cashiers: ReportCashierBucket[] }) {
  return (
    <section
      aria-labelledby="cashier-heading"
      className="rounded-[28px] bg-white p-5 shadow-card sm:p-6"
    >
      <h2 id="cashier-heading" className="text-lg font-extrabold">
        Rekap Kasir
      </h2>
      <p className="text-sm text-ink-soft">Kontribusi penjualan per kasir.</p>

      {cashiers.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl bg-cream px-5 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-white text-ink-soft">
            <UserIcon className="size-5" aria-hidden />
          </span>
          <p className="mt-3 text-sm font-semibold">Belum ada transaksi</p>
          <p className="mt-1 text-xs text-ink-soft">Rekap kasir muncul setelah ada penjualan.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {cashiers.map((cashier) => (
            <li key={cashier.id} className="py-4">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                  {initials(cashier.nama)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{cashier.nama}</p>
                      <p className="text-xs text-ink-soft">
                        @{cashier.username} · {cashier.count} transaksi
                      </p>
                    </div>
                    <p className="shrink-0 font-extrabold tabular-nums">
                      {formatRupiah(cashier.total)}
                    </p>
                  </div>
                  <div className="mt-2 flex overflow-hidden rounded-full bg-cream">
                    <span
                      className="h-1.5 bg-success"
                      style={{ width: `${cashier.total ? (cashier.cash / cashier.total) * 100 : 0}%` }}
                    />
                    <span
                      className="h-1.5 bg-info"
                      style={{ width: `${cashier.total ? (cashier.qris / cashier.total) * 100 : 0}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-xs text-ink-soft">
                    <span>Tunai {formatRupiah(cashier.cash)}</span>
                    <span>QRIS {formatRupiah(cashier.qris)}</span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
