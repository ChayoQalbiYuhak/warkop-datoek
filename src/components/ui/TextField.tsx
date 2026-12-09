'use client';

import React, { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  inputClassName?: string;
  fieldClassName?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, leading, trailing, className, inputClassName, fieldClassName, id, ...rest },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-msg`;

  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div
        className={twMerge(
          'flex h-12 items-center gap-2 rounded-2xl bg-cream px-4 transition-[box-shadow,background-color] duration-150 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/30',
          error && 'ring-2 ring-brand/50',
          fieldClassName
        )}
      >
        {leading && <span className="shrink-0 text-ink-soft">{leading}</span>}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error || hint ? messageId : undefined}
          className={twMerge(
            'h-full w-full min-w-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-soft/70',
            inputClassName
          )}
          {...rest}
        />
        {trailing}
      </div>
      {error ? (
        <p id={messageId} className="mt-1.5 text-sm font-medium text-brand">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
