import React from 'react';
import {
  BanknoteIcon,
  LandmarkIcon,
  ReceiptTextIcon,
  WalletIcon
} from 'lucide-react';
import { formatNumber, formatRupiah } from '@/utils/currency';
import type { SalesReport } from '@/types';

export function ReportSummary({ report }: { report: SalesReport }) {
  const average = report.totalTransaksi
    ? report.totalOmzet / report.totalTransaksi
    : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article className="rounded-3xl bg-brand p-5 text-white shadow-brand">
        <span className="grid size-11 place-items-center rounded-2xl bg-white/15">
          <WalletIcon className="size-5" aria-hidden />
        </span>
        <p className="mt-5 text-sm font-medium text-white/85">Total Omzet</p>
        <p className="mt-1 text-[28px] font-extrabold leading-tight tracking-tight tabular-nums">
          {formatRupiah(report.totalOmzet)}
        </p>
        <p className="mt-1 text-xs text-white/80">Tunai + QRIS pada periode ini</p>
      </article>

      <article className="rounded-3xl bg-[linear-gradient(145deg,#E6F4EC_0%,#FFFFFF_70%)] p-5 shadow-soft">
        <span className="grid size-11 place-items-center rounded-2xl bg-success text-white">
          <BanknoteIcon className="size-5" aria-hidden />
        </span>
        <p className="mt-5 text-sm font-semibold text-success">Penerimaan Tunai</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">
          {formatRupiah(report.cash.total)}
        </p>
        <p className="mt-1 text-xs text-ink-soft">{report.cash.count} transaksi tunai</p>
      </article>

      <article className="rounded-3xl bg-[linear-gradient(145deg,#E7F0FA_0%,#FFFFFF_70%)] p-5 shadow-soft">
        <span className="grid size-11 place-items-center rounded-2xl bg-info text-white">
          <LandmarkIcon className="size-5" aria-hidden />
        </span>
        <p className="mt-5 text-sm font-semibold text-info">Penerimaan QRIS</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">
          {formatRupiah(report.qris.total)}
        </p>
        <p className="mt-1 text-xs text-ink-soft">{report.qris.count} transaksi QRIS</p>
      </article>

      <article className="rounded-3xl bg-[linear-gradient(145deg,#FDF1DE_0%,#FFFFFF_70%)] p-5 shadow-soft">
        <span className="grid size-11 place-items-center rounded-2xl bg-warning text-white">
          <ReceiptTextIcon className="size-5" aria-hidden />
        </span>
        <p className="mt-5 text-sm font-semibold text-warning">Jumlah Transaksi</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">
          {formatNumber(report.totalTransaksi)}
        </p>
        <p className="mt-1 text-xs text-ink-soft">
          Rata-rata {formatRupiah(average)} / transaksi
        </p>
      </article>
    </div>
  );
}
