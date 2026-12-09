'use client';

import React from 'react';
import { CalendarIcon, PrinterIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

export type ReportPreset = 'today' | 'week' | 'month' | 'custom';

interface ReportToolbarProps {
  preset: ReportPreset;
  from: string;
  to: string;
  maxDate: string;
  onPreset: (preset: Exclude<ReportPreset, 'custom'>) => void;
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
  onPrint: () => void;
}

export function ReportToolbar({
  preset,
  from,
  to,
  maxDate,
  onPreset,
  onFrom,
  onTo,
  onPrint
}: ReportToolbarProps) {
  return (
    <div className="flex flex-col gap-3 print:hidden lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          ariaLabel="Periode laporan"
          layoutId="report-period"
          tone="page"
          value={preset === 'custom' ? null : preset}
          onChange={onPreset}
          options={[
            { value: 'today', label: 'Hari Ini' },
            { value: 'week', label: '7 Hari' },
            { value: 'month', label: 'Bulan Ini' }
          ]}
          className="self-start"
        />

        <div className="flex h-12 items-center gap-2 rounded-full bg-white px-4 shadow-soft">
          <CalendarIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
          <input
            type="date"
            value={from}
            max={to || maxDate}
            onChange={(event) => onFrom(event.target.value)}
            aria-label="Tanggal mulai laporan"
            className="min-w-0 bg-transparent text-sm font-semibold outline-none"
          />
          <span className="text-ink-soft">–</span>
          <input
            type="date"
            value={to}
            min={from}
            max={maxDate}
            onChange={(event) => onTo(event.target.value)}
            aria-label="Tanggal akhir laporan"
            className="min-w-0 bg-transparent text-sm font-semibold outline-none"
          />
        </div>
      </div>

      <Button
        variant="secondary"
        icon={<PrinterIcon className="size-4" />}
        onClick={onPrint}
        className="self-start lg:self-auto"
      >
        Cetak Laporan
      </Button>
    </div>
  );
}
