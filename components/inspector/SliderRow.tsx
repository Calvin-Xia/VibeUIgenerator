'use client';

import { useLayoutEffect, useRef } from 'react';

interface SliderRowProps {
  label: string;
  value: number;
  currentValue: () => number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}

export function SliderRow({
  label,
  value,
  currentValue,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: SliderRowProps) {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (input.current && input.current.valueAsNumber !== value) input.current.valueAsNumber = value;
  }, [value]);

  return (
    <label className="flex flex-col gap-2 text-sm font-medium">
      <span className="flex justify-between">
        {label}
        <output className="font-mono text-xs text-muted-foreground">
          {value.toFixed(step < 1 ? 2 : 0)}
          {unit}
        </output>
      </span>
      <input
        ref={input}
        type="range"
        aria-label={label}
        aria-valuetext={value + unit}
        defaultValue={value}
        min={min}
        max={max}
        step={step}
        className="h-5 w-full cursor-pointer accent-primary"
        onInput={(event) => onChange(event.currentTarget.valueAsNumber)}
        onKeyDown={(event) => {
          // Accumulate key repeats against live state. Writing the native
          // thumb after each key would force layout before the next key.
          const { key, shiftKey } = event;
          const direction =
            key === 'ArrowRight' || key === 'ArrowUp'
              ? 1
              : key === 'ArrowLeft' || key === 'ArrowDown'
                ? -1
                : 0;
          if (!direction) return;
          event.preventDefault();
          const index = Math.round((currentValue() - min) / step) + direction * (shiftKey ? 10 : 1);
          onChange(Math.min(max, Math.max(min, Number((min + step * index).toFixed(6)))));
        }}
      />
    </label>
  );
}
