'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckIcon, CircleIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatRelative } from '@/utils/date';
import type { StockNoteRecord } from '@/types';

interface StockNoteRowProps {
  item: StockNoteRecord;
  canValidate: boolean;
  onValidate: (item: StockNoteRecord) => void;
}

export function StockNoteRow({ item, canValidate, onValidate }: StockNoteRowProps) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 24, transition: { duration: 0.15 } }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:p-5"
    >
      <CircleIcon className="hidden size-6 shrink-0 text-line-strong sm:block" strokeWidth={2.25} aria-hidden />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-base font-bold">{item.namaBahan}</p>
          {item.catatan && (
            <span className="rounded-full bg-warning-soft px-3 py-0.5 text-xs font-semibold text-warning">
              {item.catatan}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          Dicatat oleh {item.dicatatOleh.nama} · {formatRelative(item.createdAt)}
        </p>
      </div>

      {canValidate && (
        <Button
          variant="successSoft"
          size="md"
          icon={<CheckIcon className="size-4" />}
          onClick={() => onValidate(item)}
          className="self-start sm:self-auto"
        >
          Tandai Sudah Dibeli
        </Button>
      )}
    </motion.li>
  );
}
