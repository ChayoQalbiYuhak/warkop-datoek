import React from 'react';
import { formatNumber } from '@/utils/currency';
import { formatDateTime } from '@/utils/date';
import type { TransactionRecord } from '@/types';

export function Receipt({ transaction }: { transaction: TransactionRecord }) {
  return (
    <div className="print-receipt w-[232px] bg-white px-4 pb-6 pt-5 font-mono text-[11px] leading-relaxed text-ink shadow-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.png" alt="Warkop Datoek" className="mx-auto block h-auto w-[120px]" />
      <p className="mt-2 text-center">
        Jl. Kampuang Lalang, Kuranji
        <br />
        Kota Padang · 14.00–02.00 WIB
      </p>
      <Divider />
      <Row label="No" value={transaction.code} />
      <Row label="Waktu" value={formatDateTime(transaction.tanggalTransaksi)} />
      <Row label="Kasir" value={transaction.kasir.nama.split(' ')[0]} />
      <Divider />
      <ul className="space-y-1.5">
        {transaction.items.map((line) => (
          <li key={line.id}>
            <p className="font-semibold">{line.namaMenu}</p>
            <div className="flex justify-between">
              <span>
                {line.kuantitas} x {formatNumber(line.hargaSatuan)}
              </span>
              <span>{formatNumber(line.subtotal)}</span>
            </div>
          </li>
        ))}
      </ul>
      <Divider />
      <div className="flex justify-between text-[13px] font-semibold">
        <span>TOTAL</span>
        <span>{formatNumber(transaction.totalHarga)}</span>
      </div>
      {transaction.metodePembayaran === 'cash' ? (
        <>
          <Row label="Tunai" value={formatNumber(transaction.jumlahBayar)} />
          <Row label="Kembali" value={formatNumber(transaction.kembalian)} />
        </>
      ) : (
        <Row label="Bayar" value="QRIS" />
      )}
      <Divider />
      <p className="text-center">Terima kasih sudah ngopi!</p>
      <p className="text-center">Sampai jumpa lagi :)</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span>{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}

function Divider() {
  return <div className="my-2 border-t border-dashed border-ink/40" aria-hidden />;
}
