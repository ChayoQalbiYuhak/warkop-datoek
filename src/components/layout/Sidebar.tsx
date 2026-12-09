'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ClockIcon } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import type { NavItem } from '@/data/navigation';

export function Sidebar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-4 left-4 z-30 hidden w-[96px] flex-col rounded-[28px] bg-white px-3 py-5 shadow-card print:hidden md:flex xl:w-64 xl:px-5">
      <div className="flex justify-center xl:justify-start">
        <Logo className="w-[72px] p-0 xl:w-[136px]" />
      </div>

      <nav aria-label="Menu utama" className="mt-8 flex flex-col gap-1.5">
        {items.map((item) => {
          const active = pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              href={item.to}
              className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 transition-colors duration-150 xl:min-h-[52px] xl:flex-row xl:justify-start xl:gap-3 xl:px-4 ${
                active ? 'text-white' : 'text-ink-soft hover:bg-cream hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-2xl bg-brand shadow-brand"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
              <item.icon className="relative size-5 shrink-0" aria-hidden />
              <span className="relative text-[11px] font-semibold xl:hidden">{item.shortLabel}</span>
              <span className="relative hidden text-sm font-semibold xl:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden rounded-2xl bg-cream p-4 xl:block">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <ClockIcon className="size-4 text-brand" aria-hidden />
          Buka hari ini
        </div>
        <p className="mt-1 text-sm text-ink-soft">14.00 – 02.00 WIB</p>
      </div>
    </aside>
  );
}
