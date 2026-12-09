import React from 'react';
import { formatRupiah } from '@/utils/currency';
import { formatDateLabel } from '@/utils/date';
import type { ReportDayBucket } from '@/types';

export function DailyBreakdown({ days }: { days: ReportDayBucket[] }) {
  const total = days.reduce(
    (accumulator, day) => ({
      count: accumulator.count + day.count,
      cash: accumulator.cash + day.cash,
      qris: accumulator.qris + day.qris,
      total: accumulator.total + day.total
    }),
    { count: 0, cash: 0, qris: 0, total: 0 }
  );

  return (
    <section
      aria-labelledby="daily-heading"
      className="rounded-[28px] bg-white p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 id="daily-heading" className="text-lg font-extrabold">
            Rekap Harian
          </h2>
          <p className="text-sm text-ink-soft">Rincian penerimaan per hari dalam periode laporan.</p>
        </div>
        <p className="text-sm text-ink-soft">{days.length} hari</p>
      </div>

      <div className="mt-4 max-h-[440px] overflow-auto print:max-h-none print:overflow-visible">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="sticky top-0 z-10 bg-white">
            <tr className="text-xs text-ink-soft">
              <th scope="col" className="px-3 py-3 font-semibold">Tanggal</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Transaksi</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Tunai</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">QRIS</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {days.map((day) => (
              <tr key={day.date} className={day.count === 0 ? 'text-ink-soft' : undefined}>
                <td className="px-3 py-3 font-semibold">
                  {formatDateLabel(day.date)}
                  <span className="ml-2 hidden text-xs font-normal text-ink-soft sm:inline">
                    {day.date}
                  </span>
                </td>
                <td className="px-3 py-3 text-right tabular-nums">{day.count}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatRupiah(day.cash)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatRupiah(day.qris)}</td>
                <td className="px-3 py-3 text-right">
                  <p className="font-bold tabular-nums">{formatRupiah(day.total)}</p>
                  {day.total > 0 && (
                    <div
                      className="ml-auto mt-1.5 flex h-1.5 w-24 overflow-hidden rounded-full bg-cream"
                      aria-hidden
                    >
                      <span
                        className="h-full bg-success"
                        style={{ width: `${(day.cash / day.total) * 100}%` }}
                      />
                      <span
                        className="h-full bg-info"
                        style={{ width: `${(day.qris / day.total) * 100}%` }}
                      />
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-line text-sm font-extrabold">
              <td className="px-3 py-3">Total</td>
              <td className="px-3 py-3 text-right tabular-nums">{total.count}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatRupiah(total.cash)}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatRupiah(total.qris)}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatRupiah(total.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
