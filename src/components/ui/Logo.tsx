import React from 'react';
import Image from 'next/image';
import { twMerge } from 'tailwind-merge';

export function Logo({ className, imgClassName }: { className?: string; imgClassName?: string }) {
  return (
    <div className={twMerge('rounded-2xl bg-white p-1.5', className)}>
      <Image
        src="/icon.png"
        alt="Warkop Datoek"
        width={1772}
        height={1181}
        priority
        className={twMerge('block h-auto w-full', imgClassName)}
      />
    </div>
  );
}
