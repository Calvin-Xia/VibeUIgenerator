'use client';

import { useId, useState } from 'react';

interface ColorPickerRowProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function ColorPickerRow({ label, value, onChange }: ColorPickerRowProps) {
  const id = useId();
  const [draft, setDraft] = useState<string>();
  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id} className="flex-1 font-medium">
        {label}
      </label>
      <input
        id={id}
        type="color"
        value={value}
        list="vibe-colors"
        className="h-8 w-8 cursor-pointer rounded border bg-transparent"
        onChange={(e) => onChange(e.target.value)}
      />
      <input
        aria-label={label + ' hex'}
        value={draft ?? value}
        maxLength={7}
        className="w-24 rounded border bg-background p-1.5 text-center font-mono text-xs uppercase"
        onChange={(e) => {
          const hex = e.target.value;
          setDraft(hex);
          if (/^#?[0-9a-f]{6}$/i.test(hex)) onChange('#' + hex.replace('#', ''));
        }}
        onBlur={() => setDraft(undefined)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
      />
    </div>
  );
}
