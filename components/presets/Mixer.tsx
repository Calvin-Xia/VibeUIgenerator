'use client';

import { useState } from 'react';
import { getButtonStyles, getCardStyles } from '@/lib/generator';
import { shapes, densities, mixTokens } from '@/lib/presets/mix';
import { useActions, useVibeStore } from '@/lib/store/vibeStore';
import { toast } from '@/components/ui/use-toast';
import { Shuffle } from 'lucide-react';

export function Mixer() {
  const themes = useVibeStore((state) => state.presets.builtIn);
  const actions = useActions();
  const [[palette, material, shape, density], choose] = useState<number[]>([0, 2, 2, 1]);
  const groups = [
    ['Palette', themes],
    ['Material', themes],
    ['Shape', shapes],
    ['Density', densities],
  ] as const;
  const selected = [palette, material, shape, density];
  const count = groups.reduce((n, [, options]) => n * options.length, 1);
  if (!count) return null;
  const tokens = mixTokens(
    themes[palette].tokens,
    themes[material].tokens,
    shapes[shape],
    densities[density]
  );
  const name = groups.map(([, options], i) => options[selected[i]].name).join(' · ');

  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center justify-between">
        <strong>{count.toLocaleString('en-US')} combinations</strong>
        <button
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
          onClick={() =>
            choose(groups.map(([, options]) => Math.floor(Math.random() * options.length)))
          }
        >
          <Shuffle size={14} />
          Shuffle
        </button>
      </div>
      <div
        className="overflow-hidden rounded-xl border p-4"
        style={{ background: tokens.theme.palette.bg }}
      >
        <div style={getCardStyles(tokens)} className="items-start gap-3">
          <span className="text-xs">
            {themes[palette].name} / {themes[material].name}
          </span>
          <span style={getButtonStyles(tokens)}>Continue</span>
        </div>
      </div>
      {groups.map(([label, options], i) => (
        <label key={label} className="flex items-center justify-between">
          {label}
          <select
            aria-label={label}
            className="w-36 rounded-md border bg-background p-2"
            value={selected[i]}
            onChange={(e) => choose(selected.map((v, j) => (i === j ? Number(e.target.value) : v)))}
          >
            {options.map(({ name }, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button
        className="w-full rounded-md bg-primary p-2 font-medium text-primary-foreground"
        onClick={() => {
          actions.applyPreset({ id: 'mix', name, tokens });
          toast({ title: 'Applied ' + name });
        }}
      >
        Apply mix
      </button>
    </div>
  );
}
