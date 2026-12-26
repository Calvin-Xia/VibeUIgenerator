'use client';

import {
  getCardStyles,
  getButtonStyles,
  resolveInteractionMotion,
  readableTextOn,
} from '@/lib/generator';
import { useFrameValue } from '@/lib/hooks/useFrameValue';

export function CardPreview() {
  const tokens = useFrameValue((state) => state.tokens);
  const { theme, interaction } = tokens;
  const { accent, text, mutedText } = theme.palette;
  const motion = resolveInteractionMotion(interaction);
  const style = {
    ...getCardStyles(tokens),
    '--lift': `${motion.hoverTranslateY}px`,
    '--press': `${motion.activeTranslateY}px`,
  };
  return (
    <div style={style} className="w-full max-w-xs gap-4 hover:translate-y-[var(--lift)]">
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold"
          style={{ background: accent, color: readableTextOn(accent, { preferred: text }) }}
        >
          UI
        </span>
        <strong>Design review</strong>
      </div>
      <p style={{ color: mutedText }}>
        Review the new palette and share your feedback with the team.
      </p>
      <div className="flex flex-wrap gap-2">
        {(['solid', 'outline'] as const).map((variant) => (
          <button
            key={variant}
            className="hover:translate-y-[var(--lift)] active:translate-y-[var(--press)]"
            style={{
              ...getButtonStyles({ ...tokens, button: { ...tokens.button, variant } }),
              paddingInline: 12,
            }}
          >
            {variant === 'solid' ? 'Review' : 'Later'}
          </button>
        ))}
      </div>
    </div>
  );
}
