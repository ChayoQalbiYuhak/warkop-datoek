'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { twMerge } from 'tailwind-merge';
import type { LucideIcon } from 'lucide-react';

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  /** null berarti tidak ada segmen yang aktif (mis. periode kustom). */
  value: T | null;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  /** "card" = permukaan putih (track krem). "page" = latar krem (track putih, aktif merah). */
  tone?: 'card' | 'page';
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  tone = 'card',
  fullWidth,
  className
}: SegmentedControlProps<T>) {
  const onPage = tone === 'page';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={twMerge(
        'inline-flex rounded-full p-1',
        onPage ? 'bg-white shadow-soft' : 'bg-cream',
        fullWidth && 'flex w-full',
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`relative flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-colors duration-150 ${
              active ? (onPage ? 'text-white' : 'text-ink') : 'text-ink-soft hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className={`absolute inset-0 rounded-full ${
                  onPage ? 'bg-brand' : 'bg-white shadow-soft'
                }`}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              {Icon && <Icon className="size-4" aria-hidden />}
              {option.label}
              {option.count !== undefined && (
                <span
                  className={`min-w-6 rounded-full px-1.5 py-0.5 text-xs font-bold ${
                    active && onPage ? 'bg-white/20 text-white' : 'bg-brand-soft text-brand'
                  }`}
                >
                  {option.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
