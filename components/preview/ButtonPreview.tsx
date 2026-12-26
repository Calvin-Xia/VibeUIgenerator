'use client';

import { useState } from 'react';
import { useFrameValue } from '@/lib/hooks/useFrameValue';
import {
  getButtonStyles,
  getHoverShadow,
  resolveInteractionMotion,
  withOpacity,
} from '@/lib/generator';

export function ButtonPreview() {
  const tokens = useFrameValue((state) => state.tokens);
  const styles = getButtonStyles(tokens);
  const [hover, setHover] = useState(false);
  const [active, setActive] = useState(false);
  const { interaction, button, theme } = tokens;
  const motion = resolveInteractionMotion(interaction);
  const brightness = active ? 1 - interaction.active.darken : 1 + interaction.hover.brighten;
  const highlight =
    button.variant === 'solid'
      ? { filter: `brightness(${brightness})` }
      : { backgroundColor: withOpacity(theme.palette.accent, active ? 0.15 : 0.08) };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          style={{
            ...styles,
            ...(hover || active ? highlight : {}),
            boxShadow: hover ? getHoverShadow(tokens) : styles.boxShadow,
            transform: `translateY(${active ? motion.activeTranslateY : hover ? motion.hoverTranslateY : 0}px)`,
          }}
          className="focus-visible:ring-2 focus-visible:ring-offset-2"
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => {
            setHover(false);
            setActive(false);
          }}
          onPointerDown={() => setActive(true)}
          onPointerUp={() => setActive(false)}
          onBlur={() => setActive(false)}
        >
          {active ? 'Pressed!' : hover ? 'Hovered!' : 'Click Me'}
        </button>
        <button style={{ ...styles, opacity: 0.6, cursor: 'not-allowed' }} disabled>
          Disabled
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-green-500" />
          <span>Hover</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-blue-500" />
          <span>Active</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-purple-500" />
          <span>Focus</span>
        </div>
      </div>
    </div>
  );
}
