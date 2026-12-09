'use client';

import React from 'react';
import { BanknoteIcon, PrinterIcon, QrCodeIcon, UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Receipt } from '@/components/pos/Receipt';
import { formatRupiah } from '@/utils/currency';
import { formatDateTime } from '@/utils/date';
import { PAYMENT_LABELS, type TransactionRecord } from '@/types';

interface TransactionDetailModalProps {
  transaction: TransactionRecord | null;
  onClose: () => void;
}

export function TransactionDetailModal({ transaction, onClose }: TransactionDetailModalProps) {
  if (!transaction) return null;

  const itemCount = transaction.items.reduce((total, line) => total + line.kuantitas, 0);

  return (
    <Modal
      open
      onClose={onClose}
      title="Detail Transaksi"
      description={transaction.code}
      size="xl"
    >
      <div className="grid gap-6 px-6 pb-6 pt-3 md:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                transaction.metodePembayaran === 'cash'
                  ? 'bg-success-soft text-success'
                  : 'bg-info-soft text-info'
              }`}
            >
              {transaction.metodePembayaran === 'cash' ? (
                <BanknoteIcon className="size-3.5" aria-hidden />
              ) : (
                <QrCodeIcon className="size-3.5" aria-hidden />
              )}
              {PAYMENT_LABELS[transaction.metodePembayaran]}
            </span>
            <span className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink-soft">
              {formatDateTime(transaction.tanggalTransaksi)}
            </span>
            <span className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink-soft">
              {itemCount} item
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand shadow-soft">
              <UserIcon className="size-4" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-ink-soft">Kasir</p>
              <p className="text-sm font-semibold">
                {transaction.kasir.nama}{' '}
                <span className="font-mono text-xs font-normal text-ink-soft">
                  @{transaction.kasir.username}
                </span>
              </p>
            </div>
          </div>

          <ul className="divide-y divide-line rounded-2xl border border-line px-4">
            {transaction.items.map((line) => (
              <li key={line.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{line.namaMenu}</p>
                  <p className="text-xs text-ink-soft">
                    {line.kuantitas} × {formatRupiah(line.hargaSatuan)}
                  </p>
                </div>
                <p className="shrink-0 font-bold tabular-nums">{formatRupiah(line.subtotal)}</p>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 rounded-2xl bg-cream px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <dt className="text-ink-soft">Total</dt>
              <dd className="text-xl font-extrabold tabular-nums">
                {formatRupiah(transaction.totalHarga)}
              </dd>
            </div>
            {transaction.metodePembayaran === 'cash' ? (
              <>
                <div className="flex items-center justify-between text-sm">
                  <dt className="text-ink-soft">Uang diterima</dt>
                  <dd className="font-semibold tabular-nums">
                    {formatRupiah(transaction.jumlahBayar)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <dt className="text-ink-soft">Kembalian</dt>
                  <dd className="font-semibold tabular-nums text-success">
                    {formatRupiah(transaction.kembalian)}
                  </dd>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between text-sm">
                <dt className="text-ink-soft">Dibayar</dt>
                <dd className="font-semibold text-info">QRIS (manual)</dd>
              </div>
            )}
          </dl>

          <Button
            variant="secondary"
            size="lg"
            icon={<PrinterIcon className="size-5" />}
            onClick={() => window.print()}
            className="w-full sm:w-auto"
          >
            Cetak Struk
          </Button>
        </div>

        <div className="flex flex-col items-center justify-start rounded-3xl bg-cream px-5 py-6">
          <p className="mb-4 text-sm font-semibold text-ink-soft">Pratinjau struk 58mm</p>
          <Receipt transaction={transaction} />
        </div>
      </div>
    </Modal>
  );
}
