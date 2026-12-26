import { readableTextOn } from '@/lib/generator';
import type { VibeTokens } from '@/lib/types/tokens';

export const shapes = [
  { name: 'Square', radius: 0 },
  { name: 'Subtle', radius: 4 },
  { name: 'Soft', radius: 12 },
  { name: 'Pill', radius: 24 },
];
export const densities = [
  { name: 'Compact', height: 36, fontSize: 12, padding: 16 },
  { name: 'Regular', height: 44, fontSize: 14, padding: 24 },
  { name: 'Roomy', height: 52, fontSize: 16, padding: 32 },
];

// Build just the chosen combination. Gradients belong to the palette so
// switching materials never puts dark text on another theme's dark canvas.
export function mixTokens(
  colors: VibeTokens,
  finish: VibeTokens,
  { radius }: (typeof shapes)[number],
  { height, fontSize, padding }: (typeof densities)[number]
): VibeTokens {
  const { palette } = colors.theme;
  const size = fontSize * 2 - 8;
  return {
    ...finish,
    theme: {
      ...colors.theme,
      typography: {
        ...finish.theme.typography,
        fontSize,
        letterSpacing: Math.min(0.05, finish.theme.typography.letterSpacing),
      },
      radius: { baseRadius: radius },
      spacing: { paddingX: padding, paddingY: fontSize - 6, cardPadding: padding },
    },
    effects: { ...finish.effects, gradient: colors.effects.gradient },
    button: { ...finish.button, radius, height },
    card: { ...finish.card, radius: radius * 1.25, padding },
    input: {
      ...finish.input,
      radius,
      height,
      borderWidth: Math.max(1, finish.effects.border.width),
    },
    avatar: {
      ...finish.avatar,
      radius,
      size: height,
      fallbackBg: palette.accent,
      fallbackText: readableTextOn(palette.accent, { preferred: palette.text }),
    },
    badge: {
      ...finish.badge,
      radius,
      fontSize: fontSize - 2,
      paddingX: fontSize - 4,
      paddingY: fontSize - 10,
    },
    checkbox: {
      ...finish.checkbox,
      radius: radius / 2,
      size,
      checkSize: size - 6,
      indicatorStyle: radius === 24 ? 'dot' : 'check',
    },
  };
}
