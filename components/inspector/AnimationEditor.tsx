'use client';

import { useState } from 'react';
import { useFrameValue } from '@/lib/hooks/useFrameValue';
import { useActions } from '@/lib/store/vibeStore';

const curves: Record<string, number[]> = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
};

function points(easing: string) {
  const values = /^cubic-bezier\(([^)]+)\)$/.exec(easing)?.[1].split(',').map(Number);
  if (values?.length === 4 && values.every(Number.isFinite)) return values;
  return Object.hasOwn(curves, easing) ? curves[easing] : curves.ease;
}

export function AnimationEditor() {
  const easing = useFrameValue((state) => state.tokens.interaction.transition.easing);
  const actions = useActions();
  const [drag, setDrag] = useState<number>();
  const coords = points(easing);
  const [x1, y1, x2, y2] = coords;
  const set = (value: string) => actions.setToken('interaction.transition.easing', value);

  return (
    <div className="space-y-3">
      <svg
        viewBox="-0.1 -0.1 1.2 1.2"
        className="aspect-square w-full touch-none rounded-md border"
        aria-label="Transition timing curve"
        onPointerMove={(e) => {
          if (drag === undefined) return;
          const box = e.currentTarget.getBoundingClientRect();
          const coordinate = (n: number) =>
            Number(Math.max(0, Math.min(1, n * 1.2 - 0.1)).toFixed(2));
          const next = [...coords];
          next[drag] = coordinate((e.clientX - box.left) / box.width);
          next[drag + 1] = coordinate((box.bottom - e.clientY) / box.height);
          set(`cubic-bezier(${next.join(', ')})`);
        }}
        onLostPointerCapture={() => setDrag(undefined)}
      >
        <g transform="translate(0 1) scale(1 -1)" strokeWidth={0.009} fill="none">
          <path d={`M0 0 L${x1} ${y1} M1 1 L${x2} ${y2}`} stroke="currentColor" opacity={0.4} />
          <path
            d={`M0 0 C${x1} ${y1} ${x2} ${y2} 1 1`}
            stroke="currentColor"
            className="text-primary"
          />
          {[0, 2].map((i) => (
            <circle
              key={i}
              cx={coords[i]}
              cy={coords[i + 1]}
              r={0.04}
              className="cursor-grab fill-primary"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag(i);
              }}
            />
          ))}
        </g>
      </svg>
      <div className="flex flex-wrap gap-2">
        {Object.keys(curves).map((name) => (
          <button
            key={name}
            onClick={() => set(name)}
            aria-pressed={easing === name}
            className="rounded bg-secondary px-2 py-1 text-xs capitalize hover:bg-secondary/80 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {name.replaceAll('-', ' ')}
          </button>
        ))}
      </div>
      <div className="font-mono text-xs text-muted-foreground">{easing}</div>
    </div>
  );
}
