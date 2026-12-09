import React from 'react';
import { UtensilsIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export function MenuThumb({
  src,
  className,
  dimmed
}: {
  src: string | null;
  className?: string;
  dimmed?: boolean;
}) {
  return (
    <div className={twMerge('overflow-hidden bg-cream', className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          className={`size-full object-cover ${dimmed ? 'opacity-60 grayscale' : ''}`}
        />
      ) : (
        <div className="grid size-full place-items-center text-ink-soft">
          <UtensilsIcon className="size-1/3 max-h-8 max-w-8" aria-hidden />
        </div>
      )}
    </div>
  );
}
