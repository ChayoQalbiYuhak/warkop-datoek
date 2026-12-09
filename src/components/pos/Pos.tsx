'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CoffeeIcon,
  SearchIcon,
  SearchXIcon,
  ShoppingBagIcon,
  XIcon
} from 'lucide-react';
import { CategoryTabs } from '@/components/ui/CategoryTabs';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { MenuCard } from '@/components/pos/MenuCard';
import { OrderPanel } from '@/components/pos/OrderPanel';
import { PaymentModal } from '@/components/pos/PaymentModal';
import { SuccessModal } from '@/components/pos/SuccessModal';
import { usePosCart } from '@/hooks/usePosCart';
import { forceLogoutAndRedirect } from '@/lib/client-auth';
import { formatRupiah } from '@/utils/currency';
import {
  MENU_CATEGORIES,
  type MenuCategory,
  type MenuItem,
  type PaymentMethod,
  type TransactionPayload,
  type TransactionRecord
} from '@/types';

type CategoryFilter = 'Semua' | MenuCategory;
const categoryOptions: CategoryFilter[] = ['Semua', ...MENU_CATEGORIES];

export function Pos() {
  const router = useRouter();
  const cart = usePosCart();

  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('Semua');
  const [payOpen, setPayOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [completed, setCompleted] = useState<TransactionRecord | null>(null);

  const loadMenus = useCallback(async () => {
    try {
      const response = await fetch('/api/pos/menu', { cache: 'no-store' });
      if (response.status === 401) {
        await forceLogoutAndRedirect(router);
        return;
      }

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message ?? 'Gagal memuat menu.');
      }

      setMenus(result.data ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal memuat menu.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadMenus();
  }, [loadMenus]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return menus.filter(
      (menu) =>
        (category === 'Semua' || menu.kategori === category) &&
        menu.namaMenu.toLowerCase().includes(keyword)
    );
  }, [menus, query, category]);

  const handleAdd = (item: MenuItem) => {
    cart.add(item);
    toast('Ditambahkan ke pesanan', {
      id: 'cart-add',
      description: item.namaMenu,
      duration: 1200
    });
  };

  const handleComplete = async (method: PaymentMethod, received: number) => {
    const payload: TransactionPayload = {
      items: cart.items.map((item) => ({
        menuId: item.menuId,
        kuantitas: item.kuantitas
      })),
      metodePembayaran: method,
      jumlahBayar: method === 'cash' ? received : undefined
    };

    const response = await fetch('/api/transaksi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (response.status === 401) {
      await forceLogoutAndRedirect(router);
      throw new Error('Sesi berakhir. Silakan login kembali.');
    }

    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.message ?? 'Gagal menyimpan transaksi.');
    }

    const transaction = result.data as TransactionRecord;
    setPayOpen(false);
    setSheetOpen(false);
    cart.clear();
    setCompleted(transaction);
    toast.success('Transaksi tersimpan', { description: transaction.code });
  };

  const panelProps = {
    items: cart.items,
    count: cart.count,
    subtotal: cart.subtotal,
    onInc: cart.inc,
    onDec: cart.dec,
    onRemove: cart.remove,
    onClear: () => setConfirmClear(true),
    onPay: () => {
      setSheetOpen(false);
      setPayOpen(true);
    }
  };

  return (
    <>
      <div className="flex items-start gap-6">
        <section aria-label="Daftar menu" className="min-w-0 flex-1 pb-24 lg:basis-[65%] lg:pb-0">
          <div className="flex h-14 items-center gap-3 rounded-full bg-white px-5 shadow-soft focus-within:ring-2 focus-within:ring-brand/30">
            <SearchIcon className="size-5 shrink-0 text-ink-soft" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari menu, misal: kopi susu"
              aria-label="Cari menu"
              className="h-full w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-ink-soft/70"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Hapus pencarian"
                className="-mr-2 grid size-10 place-items-center rounded-full text-ink-soft hover:bg-cream"
              >
                <XIcon className="size-4" />
              </button>
            )}
          </div>

          <div className="mt-4">
            <CategoryTabs
              options={categoryOptions}
              value={category}
              onChange={setCategory}
              layoutId="pos-category"
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 2xl:grid-cols-4">
            {loading ? (
              Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="rounded-3xl bg-white p-2.5 shadow-soft">
                  <Skeleton className="aspect-[4/3] w-full" />
                  <Skeleton className="mt-4 h-4 w-3/4 rounded-full" />
                  <Skeleton className="mb-1 mt-2 h-4 w-1/3 rounded-full" />
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="col-span-full rounded-3xl bg-white shadow-soft">
                <EmptyState
                  icon={menus.length === 0 ? CoffeeIcon : SearchXIcon}
                  title={menus.length === 0 ? 'Belum ada menu tersedia' : 'Menu tidak ditemukan'}
                  description={
                    menus.length === 0
                      ? 'Owner belum mengaktifkan menu. Hubungi owner untuk mengisi master menu.'
                      : `Tidak ada menu yang cocok dengan "${query}". Coba kata lain atau pilih kategori Semua.`
                  }
                />
              </div>
            ) : (
              filtered.map((item) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  qtyInCart={cart.qtyById[item.id] ?? 0}
                  onAdd={handleAdd}
                />
              ))
            )}
          </div>
        </section>

        <aside className="sticky top-[104px] hidden h-[calc(100vh-128px)] min-h-[520px] shrink-0 lg:block lg:basis-[35%]">
          <OrderPanel {...panelProps} />
        </aside>
      </div>

      <AnimatePresence>
        {cart.count > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="fixed inset-x-4 bottom-[92px] z-20 md:bottom-6 md:left-[128px] md:right-6 lg:hidden"
          >
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="flex h-16 w-full items-center gap-3 rounded-full bg-brand pl-3 pr-6 text-white shadow-brand transition-transform duration-150 active:scale-[0.98]"
            >
              <span className="grid size-11 place-items-center rounded-full bg-white/15">
                <ShoppingBagIcon className="size-5" aria-hidden />
              </span>
              <span className="flex-1 text-left">
                <span className="block text-sm font-bold">Lihat Pesanan</span>
                <span className="block text-xs text-white/85">{cart.count} item</span>
              </span>
              <span className="text-lg font-extrabold tabular-nums">
                {formatRupiah(cart.subtotal)}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        size="md"
        className="overflow-hidden"
      >
        <OrderPanel
          {...panelProps}
          onClose={() => setSheetOpen(false)}
          className="h-[85vh] shadow-none sm:h-[80vh]"
        />
      </Modal>

      <PaymentModal
        open={payOpen}
        total={cart.subtotal}
        onClose={() => setPayOpen(false)}
        onComplete={handleComplete}
      />

      <SuccessModal transaction={completed} onNewOrder={() => setCompleted(null)} />

      <ConfirmDialog
        open={confirmClear}
        title="Kosongkan pesanan?"
        description="Semua item di pesanan ini akan dihapus. Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Ya, Kosongkan"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          cart.clear();
          setConfirmClear(false);
          setSheetOpen(false);
          toast('Pesanan dikosongkan');
        }}
      />
    </>
  );
}
