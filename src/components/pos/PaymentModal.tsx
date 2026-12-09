'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircleIcon,
  BanknoteIcon,
  CheckCircle2Icon,
  CheckIcon,
  QrCodeIcon,
  SmartphoneIcon
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { formatNumber, formatRupiah, parseDigits } from '@/utils/currency';
import type { PaymentMethod } from '@/types';

interface PaymentModalProps {
  open: boolean;
  total: number;
  onClose: () => void;
  onComplete: (method: PaymentMethod, received: number) => Promise<void>;
}

const quickAmounts = [20000, 50000, 100000];

export function PaymentModal({ open, total, onClose, onComplete }: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [received, setReceived] = useState(0);
  const [qrisConfirmed, setQrisConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setMethod('cash');
      setReceived(0);
      setQrisConfirmed(false);
      setSubmitting(false);
      setError('');
    }
  }, [open]);

  const change = received - total;
  const canSubmit = method === 'cash' ? received >= total && total > 0 : qrisConfirmed;

  const handleSubmit = async () => {
    if (!canSubmit || submitting) return;

    setError('');
    setSubmitting(true);
    try {
      await onComplete(method, method === 'cash' ? received : total);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Gagal menyimpan transaksi.'
      );
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pembayaran"
      description="Pilih metode pembayaran pelanggan."
      size="md"
    >
      <div className="space-y-5 px-6 pb-6 pt-3">
        <div className="flex items-center justify-between rounded-2xl bg-cream px-5 py-4">
          <span className="text-sm font-semibold text-ink-soft">Total Tagihan</span>
          <span className="text-3xl font-extrabold tracking-tight tabular-nums">
            {formatRupiah(total)}
          </span>
        </div>

        <SegmentedControl
          ariaLabel="Metode pembayaran"
          layoutId="pay-method"
          fullWidth
          value={method}
          onChange={(value) => {
            setMethod(value);
            setError('');
          }}
          options={[
            { value: 'cash', label: 'Tunai', icon: BanknoteIcon },
            { value: 'qris', label: 'QRIS', icon: QrCodeIcon }
          ]}
        />

        <AnimatePresence mode="wait" initial={false}>
          {method === 'cash' ? (
            <motion.div
              key="cash"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="uang-diterima" className="mb-2 block text-sm font-semibold">
                  Uang Diterima
                </label>
                <div className="flex h-16 items-center gap-3 rounded-2xl bg-cream px-5 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/30">
                  <span className="text-xl font-bold text-ink-soft">Rp</span>
                  <input
                    id="uang-diterima"
                    inputMode="numeric"
                    autoFocus
                    value={received ? formatNumber(received) : ''}
                    onChange={(event) => setReceived(parseDigits(event.target.value))}
                    placeholder="0"
                    className="h-full w-full min-w-0 bg-transparent text-3xl font-extrabold tabular-nums outline-none placeholder:text-ink-soft/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <QuickButton
                  label="Uang Pas"
                  active={received === total}
                  onClick={() => setReceived(total)}
                />
                {quickAmounts.map((amount) => (
                  <QuickButton
                    key={amount}
                    label={formatNumber(amount)}
                    active={received === amount && received !== total}
                    muted={amount < total}
                    onClick={() => setReceived(amount)}
                  />
                ))}
              </div>

              <div
                className={`flex items-center justify-between rounded-2xl px-5 py-4 transition-colors duration-200 ${
                  received === 0
                    ? 'bg-cream'
                    : change >= 0
                      ? 'bg-success-soft'
                      : 'bg-warning-soft'
                }`}
                aria-live="polite"
              >
                <span
                  className={`text-sm font-semibold ${
                    received === 0
                      ? 'text-ink-soft'
                      : change >= 0
                        ? 'text-success'
                        : 'text-warning'
                  }`}
                >
                  {received === 0 ? 'Kembalian' : change >= 0 ? 'Kembalian' : 'Uang kurang'}
                </span>
                <span
                  className={`text-3xl font-extrabold tabular-nums ${
                    received === 0
                      ? 'text-ink-soft'
                      : change >= 0
                        ? 'text-success'
                        : 'text-warning'
                  }`}
                >
                  {formatRupiah(Math.abs(received === 0 ? 0 : change))}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="qris"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3 rounded-2xl bg-info-soft px-4 py-3.5 text-info">
                <SmartphoneIcon className="size-5 shrink-0" aria-hidden />
                <p className="text-sm font-semibold">Minta pelanggan menunjukkan bukti transfer</p>
              </div>

              <div className="rounded-2xl border-2 border-dashed border-line-strong p-5">
                <p className="text-sm font-bold">Cek di layar HP pelanggan:</p>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {[
                    ['Nama penerima', 'Warkop Datoek'],
                    ['Nominal', formatRupiah(total)],
                    ['Status', 'Berhasil / Sukses'],
                    ['Waktu', 'Baru saja (beberapa menit terakhir)']
                  ].map(([key, value]) => (
                    <li key={key} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-cream text-ink-soft">
                        <CheckIcon className="size-3" aria-hidden />
                      </span>
                      <span className="text-ink-soft">
                        {key}: <span className="font-semibold text-ink">{value}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {qrisConfirmed ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-success-soft px-4 py-3.5 text-success">
                  <span className="flex items-center gap-2 text-sm font-bold">
                    <CheckCircle2Icon className="size-5" aria-hidden />
                    Pembayaran QRIS dikonfirmasi
                  </span>
                  <button
                    type="button"
                    onClick={() => setQrisConfirmed(false)}
                    className="h-10 rounded-full px-3 text-sm font-semibold underline-offset-2 hover:underline"
                  >
                    Batalkan
                  </button>
                </div>
              ) : (
                <Button
                  variant="successSoft"
                  size="lg"
                  className="w-full"
                  icon={<CheckCircle2Icon className="size-5" />}
                  onClick={() => setQrisConfirmed(true)}
                >
                  Konfirmasi Pembayaran Diterima
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-brand-soft px-4 py-3 text-sm font-semibold text-brand"
          >
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <Button variant="secondary" size="lg" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button
            size="lg"
            className="flex-1"
            disabled={!canSubmit}
            loading={submitting}
            onClick={handleSubmit}
          >
            Selesaikan Transaksi
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function QuickButton({
  label,
  active,
  muted,
  onClick
}: {
  label: string;
  active: boolean;
  muted?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-12 rounded-full text-sm font-bold transition-[background-color,color,box-shadow,transform] duration-150 active:scale-95 ${
        active
          ? 'bg-ink text-white'
          : muted
            ? 'bg-white text-ink-soft shadow-soft'
            : 'bg-white text-ink shadow-soft hover:bg-cream'
      }`}
    >
      {label}
    </button>
  );
}
