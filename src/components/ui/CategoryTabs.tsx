'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CategoryTabsProps<T extends string> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
}

export function CategoryTabs<T extends string>({ options, value, onChange, layoutId }: CategoryTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label="Kategori menu"
      className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1"
    >
      {options.map((category) => {
        const active = category === value;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(category)}
            className={`relative h-11 shrink-0 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-colors duration-150 ${
              active ? 'text-white' : 'bg-white text-ink-soft shadow-soft hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-brand shadow-brand"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{category}</span>
          </button>
        );
      })}
    </div>
  );
}
