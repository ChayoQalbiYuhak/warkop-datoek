'use client';

import React from 'react';
import { PencilIcon, Trash2Icon } from 'lucide-react';
import { MenuThumb } from '@/components/ui/MenuThumb';
import { Toggle } from '@/components/ui/Toggle';
import { formatRupiah } from '@/utils/currency';
import type { MenuItem } from '@/types';

interface MenuTableProps {
  items: MenuItem[];
  onToggle: (item: MenuItem) => void;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
}

export function MenuTable({ items, onToggle, onEdit, onDelete }: MenuTableProps) {
  return (
    <>
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="text-xs text-ink-soft">
            <th scope="col" className="px-4 py-3 font-semibold">
              Menu
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Kategori
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Harga
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Tersedia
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
                  <MenuThumb
                    src={item.fotoUrl}
                    dimmed={!item.isActive}
                    className="size-14 shrink-0 rounded-2xl"
                  />
                  <span className="font-semibold">{item.namaMenu}</span>
                </div>
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink-soft">
                  {item.kategori}
                </span>
              </td>
              <td className="px-4 py-3 font-bold tabular-nums">{formatRupiah(item.harga)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Toggle
                    checked={item.isActive}
                    onChange={() => onToggle(item)}
                    label={`Ketersediaan ${item.namaMenu}`}
                  />
                  <span
                    className={`text-xs font-semibold ${
                      item.isActive ? 'text-success' : 'text-ink-soft'
                    }`}
                  >
                    {item.isActive ? 'Tersedia' : 'Nonaktif'}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit ${item.namaMenu}`}
                    className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream hover:text-ink"
                  >
                    <PencilIcon className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={`Hapus ${item.namaMenu}`}
                    className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand"
                  >
                    <Trash2Icon className="size-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-line md:hidden">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-4 py-3">
            <MenuThumb
              src={item.fotoUrl}
              dimmed={!item.isActive}
              className="size-16 shrink-0 rounded-2xl"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item.namaMenu}</p>
              <p className="text-sm text-ink-soft">
                {item.kategori} · <span className="font-bold text-ink">{formatRupiah(item.harga)}</span>
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Toggle
                  checked={item.isActive}
                  onChange={() => onToggle(item)}
                  label={`Ketersediaan ${item.namaMenu}`}
                />
                <span
                  className={`text-xs font-semibold ${
                    item.isActive ? 'text-success' : 'text-ink-soft'
                  }`}
                >
                  {item.isActive ? 'Tersedia' : 'Nonaktif'}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(item)}
                aria-label={`Edit ${item.namaMenu}`}
                className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream hover:text-ink"
              >
                <PencilIcon className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(item)}
                aria-label={`Hapus ${item.namaMenu}`}
                className="grid size-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand"
              >
                <Trash2Icon className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
