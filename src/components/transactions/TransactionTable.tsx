'use client';

import React from 'react';
import { EyeIcon } from 'lucide-react';
import { formatRupiah } from '@/utils/currency';
import { formatTime } from '@/utils/date';
import { PAYMENT_LABELS, type TransactionRecord } from '@/types';

interface TransactionTableProps {
  items: TransactionRecord[];
  onOpen: (transaction: TransactionRecord) => void;
}

export function TransactionTable({ items, onOpen }: TransactionTableProps) {
  return (
    <>
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="text-xs text-ink-soft">
            <th scope="col" className="px-4 py-3 font-semibold">
              No. Transaksi
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Waktu
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Kasir
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Item
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Metode
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Total
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((transaction) => {
            const itemCount = transaction.items.reduce(
              (total, line) => total + line.kuantitas,
              0
            );

            return (
              <tr key={transaction.id}>
                <td className="px-4 py-3 font-semibold tabular-nums">{transaction.code}</td>
                <td className="px-4 py-3 tabular-nums text-ink-soft">
                  {formatTime(transaction.tanggalTransaksi)}
                </td>
                <td className="px-4 py-3">{transaction.kasir.nama}</td>
                <td className="px-4 py-3 text-ink-soft">{itemCount} item</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      transaction.metodePembayaran === 'cash'
                        ? 'bg-success-soft text-success'
                        : 'bg-info-soft text-info'
                    }`}
                  >
                    {PAYMENT_LABELS[transaction.metodePembayaran]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-bold tabular-nums">
                  {formatRupiah(transaction.totalHarga)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onOpen(transaction)}
                      aria-label={`Lihat detail ${transaction.code}`}
                      className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream hover:text-ink"
                    >
                      <EyeIcon className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ul className="divide-y divide-line md:hidden">
        {items.map((transaction) => {
          const itemCount = transaction.items.reduce(
            (total, line) => total + line.kuantitas,
            0
          );

          return (
            <li key={transaction.id}>
              <button
                type="button"
                onClick={() => onOpen(transaction)}
                aria-label={`Lihat detail ${transaction.code}`}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-cream/60"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold tabular-nums">{transaction.code}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {formatTime(transaction.tanggalTransaksi)} · {transaction.kasir.nama} ·{' '}
                    {itemCount} item
                  </p>
                  <span
                    className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      transaction.metodePembayaran === 'cash'
                        ? 'bg-success-soft text-success'
                        : 'bg-info-soft text-info'
                    }`}
                  >
                    {PAYMENT_LABELS[transaction.metodePembayaran]}
                  </span>
                </div>
                <div className="text-right">
                  <p className="font-bold tabular-nums">{formatRupiah(transaction.totalHarga)}</p>
                  <p className="mt-1 text-xs font-semibold text-brand">Lihat detail</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
