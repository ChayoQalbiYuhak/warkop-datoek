'use client';

import React from 'react';

const presets = ['Tinggal sedikit', 'Hampir habis', 'Habis', 'Perlu restock'];

interface NotePresetChipsProps {
  value: string;
  onPick: (note: string) => void;
}

export function NotePresetChips({ value, onPick }: NotePresetChipsProps) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {presets.map((preset) => {
        const active = value === preset;
        return (
          <button
            key={preset}
            type="button"
            onClick={() => onPick(preset)}
            aria-pressed={active}
            className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors duration-150 ${
              active ? 'bg-ink text-white' : 'bg-cream text-ink-soft hover:text-ink'
            }`}
          >
            {preset}
          </button>
        );
      })}
    </div>
  );
}
