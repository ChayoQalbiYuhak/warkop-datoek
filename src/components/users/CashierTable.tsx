'use client';

import React from 'react';
import { PencilIcon } from 'lucide-react';
import { Toggle } from '@/components/ui/Toggle';
import { formatDate } from '@/utils/date';
import type { CashierAccount } from '@/types';

interface CashierTableProps {
  items: CashierAccount[];
  onToggle: (item: CashierAccount) => void;
  onEdit: (item: CashierAccount) => void;
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function CashierTable({ items, onToggle, onEdit }: CashierTableProps) {
  return (
    <>
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="text-xs text-ink-soft">
            <th scope="col" className="px-4 py-3 font-semibold">
              Nama
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Username
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Status
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Dibuat
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                    {initials(item.nama)}
                  </div>
                  <span className="font-semibold">{item.nama}</span>
                </div>
              </td>
              <td className="px-4 py-3 font-mono text-sm text-ink-soft">@{item.username}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Toggle
                    checked={item.isActive}
                    onChange={() => onToggle(item)}
                    label={`Status akun ${item.nama}`}
                  />
                  <span
                    className={`text-xs font-semibold ${
                      item.isActive ? 'text-success' : 'text-ink-soft'
                    }`}
                  >
                    {item.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-ink-soft">{formatDate(item.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit akun ${item.nama}`}
                    className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream hover:text-ink"
                  >
                    <PencilIcon className="size-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-line md:hidden">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-3 px-4 py-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand">
              {initials(item.nama)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item.nama}</p>
              <p className="font-mono text-xs text-ink-soft">@{item.username}</p>
              <div className="mt-2 flex items-center gap-2">
                <Toggle
                  checked={item.isActive}
                  onChange={() => onToggle(item)}
                  label={`Status akun ${item.nama}`}
                />
                <span
                  className={`text-xs font-semibold ${
                    item.isActive ? 'text-success' : 'text-ink-soft'
                  }`}
                >
                  {item.isActive ? 'Aktif' : 'Nonaktif'}
                </span>
                <span className="text-[11px] text-ink-soft">· {formatDate(item.createdAt)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label={`Edit akun ${item.nama}`}
              className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream hover:text-ink"
            >
              <PencilIcon className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
