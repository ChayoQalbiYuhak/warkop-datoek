'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MinusIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { MenuThumb } from '@/components/ui/MenuThumb';
import { formatRupiah } from '@/utils/currency';
import type { CartItem } from '@/types';

interface OrderItemRowProps {
  item: CartItem;
  onInc: (menuId: string) => void;
  onDec: (menuId: string) => void;
  onRemove: (menuId: string) => void;
}

export function OrderItemRow({ item, onInc, onDec, onRemove }: OrderItemRowProps) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 24, transition: { duration: 0.15 } }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="rounded-2xl px-2 py-3"
    >
      <div className="flex gap-3">
        <MenuThumb src={item.fotoUrl} className="size-14 shrink-0 rounded-xl" />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{item.namaMenu}</p>
              <p className="text-sm text-ink-soft">{formatRupiah(item.harga)}</p>
            </div>
            <button
              type="button"
              onClick={() => onRemove(item.menuId)}
              aria-label={`Hapus ${item.namaMenu}`}
              className="-mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-ink-soft transition-colors duration-150 hover:bg-brand-soft hover:text-brand"
            >
              <Trash2Icon className="size-4" />
            </button>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center rounded-full bg-cream p-1">
              <button
                type="button"
                onClick={() => onDec(item.menuId)}
                aria-label={`Kurangi ${item.namaMenu}`}
                className="grid size-10 place-items-center rounded-full bg-white text-ink shadow-soft transition-transform duration-100 active:scale-90"
              >
                <MinusIcon className="size-4" />
              </button>
              <span className="w-9 text-center font-bold tabular-nums" aria-live="polite">
                {item.kuantitas}
              </span>
              <button
                type="button"
                onClick={() => onInc(item.menuId)}
                aria-label={`Tambah ${item.namaMenu}`}
                className="grid size-10 place-items-center rounded-full bg-brand text-white transition-transform duration-100 active:scale-90"
              >
                <PlusIcon className="size-4" />
              </button>
            </div>
            <p className="font-bold tabular-nums">{formatRupiah(item.harga * item.kuantitas)}</p>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
