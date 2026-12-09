import { Clock3Icon, StoreIcon } from 'lucide-react';

export const metadata = {
  title: 'Kasir'
};

export default function KasirPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-[28px] bg-white p-8 text-center shadow-card">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-brand-soft text-brand">
          <StoreIcon className="size-7" aria-hidden />
        </div>
        <h2 className="mt-5 text-xl font-extrabold">Halaman Kasir segera hadir</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
          Fondasi aplikasi, akun kasir, dan master menu sudah siap. Layar POS, pembayaran, dan
          struk akan dikerjakan pada Sprint 2.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-xs font-semibold text-ink-soft">
          <Clock3Icon className="size-4 text-brand" aria-hidden />
          Operasional 14.00 – 02.00 WIB
        </div>
      </div>
    </div>
  );
}
