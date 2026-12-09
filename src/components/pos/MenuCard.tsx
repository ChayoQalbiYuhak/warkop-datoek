'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PlusIcon } from 'lucide-react';
import { MenuThumb } from '@/components/ui/MenuThumb';
import { formatRupiah } from '@/utils/currency';
import type { MenuItem } from '@/types';

interface MenuCardProps {
  item: MenuItem;
  qtyInCart: number;
  onAdd: (item: MenuItem) => void;
}

export function MenuCard({ item, qtyInCart, onAdd }: MenuCardProps) {
  return (
    <button
      type="button"
      onClick={() => onAdd(item)}
      aria-label={`Tambah ${item.namaMenu}, ${formatRupiah(item.harga)}`}
      className="group relative flex flex-col rounded-3xl bg-white p-2.5 text-left shadow-soft transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-card active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="relative">
        <MenuThumb src={item.fotoUrl} className="aspect-[4/3] w-full rounded-2xl" />

        <AnimatePresence>
          {qtyInCart > 0 && (
            <motion.span
              key={qtyInCart}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="absolute right-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-brand shadow-soft"
            >
              {qtyInCart}× di pesanan
            </motion.span>
          )}
        </AnimatePresence>

        <span
          aria-hidden
          className="absolute -bottom-5 right-3 grid size-11 place-items-center rounded-full bg-brand text-white shadow-brand ring-4 ring-white transition-transform duration-150 ease-out group-hover:scale-105 group-active:scale-95"
        >
          <PlusIcon className="size-5" strokeWidth={2.5} />
        </span>
      </div>

      <div className="px-1.5 pb-1 pr-14 pt-3">
        <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink">
          {item.namaMenu}
        </p>
        <p className="mt-1 text-sm font-bold text-brand">{formatRupiah(item.harga)}</p>
      </div>
    </button>
  );
}
