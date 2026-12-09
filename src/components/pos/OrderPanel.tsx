'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CoffeeIcon, XIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { OrderItemRow } from '@/components/pos/OrderItemRow';
import { formatRupiah } from '@/utils/currency';
import type { CartItem } from '@/types';

interface OrderPanelProps {
  items: CartItem[];
  count: number;
  subtotal: number;
  onInc: (menuId: string) => void;
  onDec: (menuId: string) => void;
  onRemove: (menuId: string) => void;
  onClear: () => void;
  onPay: () => void;
  onClose?: () => void;
  className?: string;
}

export function OrderPanel({
  items,
  count,
  subtotal,
  onInc,
  onDec,
  onRemove,
  onClear,
  onPay,
  onClose,
  className
}: OrderPanelProps) {
  const empty = items.length === 0;

  return (
    <section
      aria-label="Pesanan saat ini"
      className={twMerge('flex h-full flex-col rounded-[28px] bg-white shadow-card', className)}
    >
      <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-5">
        <div>
          <h2 className="text-lg font-extrabold">Pesanan</h2>
          <p className="text-sm text-ink-soft">
            Pesanan baru · {count} item
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pesanan"
            className="-mr-2 grid size-11 place-items-center rounded-full text-ink-soft hover:bg-cream hover:text-ink"
          >
            <XIcon className="size-5" />
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3">
        {empty ? (
          <EmptyState
            icon={CoffeeIcon}
            title="Belum ada pesanan"
            description="Ketuk menu untuk menambahkannya ke pesanan pelanggan."
          />
        ) : (
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <OrderItemRow
                  key={item.menuId}
                  item={item}
                  onInc={onInc}
                  onDec={onDec}
                  onRemove={onRemove}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="space-y-3 border-t border-line px-5 pb-5 pt-4">
        <div className="flex items-center justify-between text-sm text-ink-soft">
          <span>Subtotal ({count} item)</span>
          <span className="font-semibold tabular-nums text-ink">{formatRupiah(subtotal)}</span>
        </div>
        <div className="flex items-end justify-between">
          <span className="text-base font-bold">TOTAL</span>
          <motion.span
            key={subtotal}
            initial={{ opacity: 0.4, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="text-3xl font-extrabold tracking-tight tabular-nums text-ink"
          >
            {formatRupiah(subtotal)}
          </motion.span>
        </div>
        <div className="flex gap-3 pt-1">
          <Button variant="secondary" size="lg" onClick={onClear} disabled={empty} className="px-5">
            Kosongkan
          </Button>
          <Button size="lg" onClick={onPay} disabled={empty} className="flex-1">
            Bayar
          </Button>
        </div>
      </div>
    </section>
  );
}
