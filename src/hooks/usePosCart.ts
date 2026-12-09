'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CartItem, MenuItem } from '@/types';

export function usePosCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const add = useCallback((menu: MenuItem) => {
    setItems((previous) => {
      const existing = previous.find((item) => item.menuId === menu.id);
      if (existing) {
        return previous.map((item) =>
          item.menuId === menu.id
            ? { ...item, kuantitas: Math.min(item.kuantitas + 1, 99) }
            : item
        );
      }
      return [
        ...previous,
        {
          menuId: menu.id,
          namaMenu: menu.namaMenu,
          harga: menu.harga,
          fotoUrl: menu.fotoUrl,
          kuantitas: 1
        }
      ];
    });
  }, []);

  const inc = useCallback((menuId: string) => {
    setItems((previous) =>
      previous.map((item) =>
        item.menuId === menuId
          ? { ...item, kuantitas: Math.min(item.kuantitas + 1, 99) }
          : item
      )
    );
  }, []);

  const dec = useCallback((menuId: string) => {
    setItems((previous) =>
      previous
        .map((item) =>
          item.menuId === menuId ? { ...item, kuantitas: item.kuantitas - 1 } : item
        )
        .filter((item) => item.kuantitas > 0)
    );
  }, []);

  const remove = useCallback((menuId: string) => {
    setItems((previous) => previous.filter((item) => item.menuId !== menuId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const { count, subtotal, qtyById } = useMemo(() => {
    const map: Record<string, number> = {};
    let totalItems = 0;
    let totalPrice = 0;

    items.forEach((item) => {
      map[item.menuId] = item.kuantitas;
      totalItems += item.kuantitas;
      totalPrice += item.kuantitas * item.harga;
    });

    return { count: totalItems, subtotal: totalPrice, qtyById: map };
  }, [items]);

  return { items, add, inc, dec, remove, clear, count, subtotal, qtyById };
}
