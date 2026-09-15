import { VibeTokens } from '@/lib/types/tokens';
import { ExportResult } from './export';
import { shadowFromElevation } from './shadow';

interface FigmaToken {
  value: string;
  type: string;
}

interface FigmaTokenGroup {
  [key: string]: FigmaToken | FigmaTokenGroup;
}

export function generateFigmaTokens(tokens: VibeTokens): ExportResult {
  const { theme, effects, button, card, input, badge, avatar, checkbox } = tokens;

  const figmaTokens: FigmaTokenGroup = {
    color: {
      accent: { value: theme.palette.accent, type: 'color' },
      accent2: { value: theme.palette.accent2 ?? theme.palette.accent, type: 'color' },
      background: { value: theme.palette.bg, type: 'color' },
      surface: { value: theme.palette.surface, type: 'color' },
      text: { value: theme.palette.text, type: 'color' },
      mutedText: { value: theme.palette.mutedText, type: 'color' },
      border: { value: theme.palette.border, type: 'color' },
      shadow: { value: effects.shadow.color, type: 'color' }
    },
    typography: {
      fontFamily: { value: theme.typography.fontFamily, type: 'fontFamily' },
      fontSize: { value: `${theme.typography.fontSize}px`, type: 'fontSize' },
      fontWeight: { value: String(theme.typography.fontWeight), type: 'fontWeight' },
      letterSpacing: { value: `${theme.typography.letterSpacing}em`, type: 'letterSpacing' },
      badgeSize: { value: `${badge.fontSize}px`, type: 'fontSize' },
      badgeWeight: { value: String(badge.fontWeight), type: 'fontWeight' }
    },
    borderRadius: {
      button: { value: `${button.radius}px`, type: 'borderRadius' },
      card: { value: `${card.radius}px`, type: 'borderRadius' },
      input: { value: `${input.radius}px`, type: 'borderRadius' },
      badge: { value: `${badge.radius}px`, type: 'borderRadius' },
      avatar: { value: `${avatar.radius}px`, type: 'borderRadius' },
      checkbox: { value: `${checkbox.radius}px`, type: 'borderRadius' }
    },
    spacing: {
      paddingX: { value: `${theme.spacing.paddingX}px`, type: 'spacing' },
      paddingY: { value: `${theme.spacing.paddingY}px`, type: 'spacing' },
      cardPadding: { value: `${theme.spacing.cardPadding}px`, type: 'spacing' },
      badgePaddingX: { value: `${badge.paddingX}px`, type: 'spacing' },
      badgePaddingY: { value: `${badge.paddingY}px`, type: 'spacing' }
    },
    sizing: {
      buttonHeight: { value: `${button.height}px`, type: 'sizing' },
      inputHeight: { value: `${input.height}px`, type: 'sizing' },
      avatar: { value: `${avatar.size}px`, type: 'sizing' },
      checkbox: { value: `${checkbox.size}px`, type: 'sizing' }
    },
    borderWidth: {
      base: { value: `${effects.border.width}px`, type: 'borderWidth' },
      input: { value: `${input.borderWidth}px`, type: 'borderWidth' },
      avatar: { value: `${avatar.borderWidth}px`, type: 'borderWidth' },
      checkbox: { value: `${checkbox.borderWidth}px`, type: 'borderWidth' }
    },
    motion: {
      duration: { value: `${tokens.interaction.transition.duration}ms`, type: 'duration' },
      easing: { value: tokens.interaction.transition.easing, type: 'cubicBezier' }
    },
    boxShadow: {
      elevation: {
        value: shadowFromElevation({
          elevation: effects.shadow.elevation,
          softness: effects.shadow.softness,
          spread: effects.shadow.spread,
          color: effects.shadow.color
        }),
        type: 'boxShadow'
      },
      hover: {
        value: shadowFromElevation({
          elevation: Math.min(effects.shadow.elevation + 2, 24),
          softness: effects.shadow.softness,
          spread: effects.shadow.spread + 2,
          color: effects.shadow.color
        }),
        type: 'boxShadow'
      }
    }
  };

  const code = JSON.stringify(figmaTokens, null, 2);

  return {
    code,
    filename: 'figma-tokens.json',
    language: 'json'
  };
}
