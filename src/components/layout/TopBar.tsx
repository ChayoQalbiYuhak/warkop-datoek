'use client';

import React from 'react';
import { LogOutIcon } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { formatLongToday } from '@/utils/date';
import type { SessionUser } from '@/types';

interface TopBarProps {
  title: string;
  user: SessionUser;
  onLogout: () => void;
}

export function TopBar({ title, user, onLogout }: TopBarProps) {
  const initials = user.nama
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const isOwner = user.role === 'owner';

  return (
    <header className="sticky top-0 z-20 bg-cream/90 px-4 py-3 backdrop-blur-md print:hidden md:px-6 md:py-4">
      <div className="flex items-center gap-3">
        <Logo className="w-[68px] shrink-0 rounded-xl p-1 shadow-soft md:hidden" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-extrabold tracking-tight text-ink md:text-2xl">{title}</h1>
          <p className="hidden text-sm text-ink-soft sm:block" suppressHydrationWarning>
            {formatLongToday()}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-white p-1.5 shadow-soft">
          <div
            className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand"
            aria-hidden
          >
            {initials}
          </div>
          <div className="hidden pr-1 leading-tight sm:block">
            <p className="max-w-[160px] truncate text-sm font-semibold text-ink">{user.nama}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              isOwner ? 'bg-warning-soft text-warning' : 'bg-info-soft text-info'
            }`}
          >
            {isOwner ? 'Owner' : 'Kasir'}
          </span>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar"
            className="flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink-soft transition-colors duration-150 hover:bg-brand-soft hover:text-brand"
          >
            <LogOutIcon className="size-4" aria-hidden />
            <span className="hidden lg:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
