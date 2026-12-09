'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckIcon, PlusIcon, PrinterIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Receipt } from '@/components/pos/Receipt';
import { formatRupiah } from '@/utils/currency';
import { PAYMENT_LABELS, type TransactionRecord } from '@/types';

interface SuccessModalProps {
  transaction: TransactionRecord | null;
  onNewOrder: () => void;
}

export function SuccessModal({ transaction, onNewOrder }: SuccessModalProps) {
  return (
    <Modal open={!!transaction} onClose={onNewOrder} size="xl">
      {transaction && (
        <div className="grid md:grid-cols-[1fr_auto]">
          <div className="p-6 sm:p-8">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22, delay: 0.05 }}
              className="grid size-16 place-items-center rounded-full bg-success text-white"
            >
              <CheckIcon className="size-8" strokeWidth={3} aria-hidden />
            </motion.div>

            <h2 className="mt-5 text-2xl font-extrabold tracking-tight">Transaksi Berhasil</h2>
            <p className="mt-1 text-ink-soft">
              Pembayaran sudah diterima. Serahkan struk ke pelanggan.
            </p>

            <dl className="mt-6 divide-y divide-line rounded-2xl bg-cream px-5">
              <DetailRow label="No. Transaksi" value={transaction.code} />
              <DetailRow
                label="Metode"
                value={
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      transaction.metodePembayaran === 'cash'
                        ? 'bg-success-soft text-success'
                        : 'bg-info-soft text-info'
                    }`}
                  >
                    {PAYMENT_LABELS[transaction.metodePembayaran]}
                  </span>
                }
              />
              <DetailRow
                label="Total"
                value={
                  <span className="text-lg font-extrabold">
                    {formatRupiah(transaction.totalHarga)}
                  </span>
                }
              />
              {transaction.metodePembayaran === 'cash' && (
                <>
                  <DetailRow label="Uang Diterima" value={formatRupiah(transaction.jumlahBayar)} />
                  <DetailRow
                    label="Kembalian"
                    value={
                      <span className="text-2xl font-extrabold text-success">
                        {formatRupiah(transaction.kembalian)}
                      </span>
                    }
                  />
                </>
              )}
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                variant="secondary"
                size="lg"
                icon={<PrinterIcon className="size-5" />}
                onClick={() => window.print()}
              >
                Cetak Struk
              </Button>
              <Button
                size="lg"
                className="flex-1"
                icon={<PlusIcon className="size-5" />}
                onClick={onNewOrder}
              >
                Pesanan Baru
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center bg-cream px-6 py-8 md:rounded-r-[28px]">
            <p className="mb-4 text-sm font-semibold text-ink-soft">Pratinjau struk 58mm</p>
            <Receipt transaction={transaction} />
          </div>
        </div>
      )}
    </Modal>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-4 py-2.5">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="text-right font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
