import React from 'react';
import { CoffeeIcon } from 'lucide-react';
import { formatNumber, formatRupiah } from '@/utils/currency';
import type { ReportTopMenu } from '@/types';

export function TopMenus({ items }: { items: ReportTopMenu[] }) {
  const max = Math.max(...items.map((item) => item.kuantitas), 1);

  return (
    <section
      aria-labelledby="top-menu-heading"
      className="rounded-[28px] bg-white p-5 shadow-card sm:p-6"
    >
      <h2 id="top-menu-heading" className="text-lg font-extrabold">
        Menu Terlaris
      </h2>
      <p className="text-sm text-ink-soft">Berdasarkan jumlah porsi terjual.</p>

      {items.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl bg-cream px-5 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-white text-ink-soft">
            <CoffeeIcon className="size-5" aria-hidden />
          </span>
          <p className="mt-3 text-sm font-semibold">Belum ada menu terjual</p>
          <p className="mt-1 text-xs text-ink-soft">Data muncul setelah ada transaksi.</p>
        </div>
      ) : (
        <ol className="mt-5 space-y-4">
          {items.map((item, index) => (
            <li key={item.namaMenu} className="flex items-center gap-3">
              <span
                className={`w-5 text-center text-sm font-extrabold ${
                  index === 0 ? 'text-brand' : 'text-ink-soft'
                }`}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{item.namaMenu}</p>
                  <p className="shrink-0 text-sm font-bold tabular-nums">
                    {formatNumber(item.kuantitas)}×
                  </p>
                </div>
                <div className="mt-1.5 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${(item.kuantitas / max) * 100}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-xs text-ink-soft tabular-nums">
                    {formatRupiah(item.omzet)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
