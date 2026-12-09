import React from 'react';
import { twMerge } from 'tailwind-merge';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={twMerge('animate-pulse rounded-2xl bg-line', className)} />;
}
