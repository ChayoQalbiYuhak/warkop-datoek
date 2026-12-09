'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import type { NavItem } from '@/data/navigation';

export function MobileTabBar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-3 bottom-3 z-30 flex gap-1 rounded-[24px] bg-white p-1.5 shadow-lift print:hidden md:hidden"
    >
      {items.map((item) => {
        const active = pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            href={item.to}
            className={`relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] transition-colors duration-150 ${
              active ? 'text-white' : 'text-ink-soft'
            }`}
          >
            {active && (
              <motion.span
                layoutId="tabbar-active"
                className="absolute inset-0 rounded-[18px] bg-brand"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            <item.icon className="relative size-5" aria-hidden />
            <span className="relative text-[11px] font-semibold">{item.shortLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}
