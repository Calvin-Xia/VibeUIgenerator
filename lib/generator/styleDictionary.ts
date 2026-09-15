import { VibeTokens } from '@/lib/types/tokens';
import { ExportResult } from './export';
import { shadowFromElevation } from './shadow';

export function generateStyleDictionary(tokens: VibeTokens): ExportResult {
  const { theme, effects, button, card, input, badge, avatar, checkbox } = tokens;

  const sdTokens = {
    color: {
      brand: {
        primary: { value: theme.palette.accent },
        secondary: { value: theme.palette.accent2 || theme.palette.accent }
      },
      background: {
        primary: { value: theme.palette.bg },
        secondary: { value: theme.palette.surface }
      },
      text: {
        primary: { value: theme.palette.text },
        secondary: { value: theme.palette.mutedText }
      },
      border: {
        primary: { value: theme.palette.border }
      },
      status: {
        success: { value: badge.statusColors?.success ?? '#22c55e' },
        error: { value: badge.statusColors?.error ?? '#ef4444' },
        warning: { value: badge.statusColors?.warning ?? '#f59e0b' }
      }
    },
    size: {
      font: {
        base: { value: `${theme.typography.fontSize}px` },
        family: { value: theme.typography.fontFamily },
        weight: {
          normal: { value: String(theme.typography.fontWeight) }
        },
        badge: { value: `${badge.fontSize}px` }
      },
      spacing: {
        horizontal: { value: `${theme.spacing.paddingX}px` },
        vertical: { value: `${theme.spacing.paddingY}px` },
        card: { value: `${theme.spacing.cardPadding}px` },
        badgeHorizontal: { value: `${badge.paddingX}px` },
        badgeVertical: { value: `${badge.paddingY}px` }
      },
      border: {
        radius: {
          button: { value: `${button.radius}px` },
          card: { value: `${card.radius}px` },
          input: { value: `${input.radius}px` },
          badge: { value: `${badge.radius}px` },
          avatar: { value: `${avatar.radius}px` },
          checkbox: { value: `${checkbox.radius}px` }
        },
        width: {
          base: { value: `${effects.border.width}px` },
          input: { value: `${input.borderWidth}px` },
          avatar: { value: `${avatar.borderWidth}px` },
          checkbox: { value: `${checkbox.borderWidth}px` }
        }
      },
      component: {
        buttonHeight: { value: `${button.height}px` },
        inputHeight: { value: `${input.height}px` },
        avatar: { value: `${avatar.size}px` },
        checkbox: { value: `${checkbox.size}px` }
      }
    },
    shadow: {
      elevation: {
        value: shadowFromElevation({
          elevation: effects.shadow.elevation,
          softness: effects.shadow.softness,
          spread: effects.shadow.spread,
          color: effects.shadow.color
        })
      },
      hover: {
        value: shadowFromElevation({
          elevation: Math.min(effects.shadow.elevation + 2, 24),
          softness: effects.shadow.softness,
          spread: effects.shadow.spread + 2,
          color: effects.shadow.color
        })
      }
    },
    animation: {
      duration: {
        fast: { value: `${tokens.interaction.transition.duration}ms` }
      },
      easing: {
        default: { value: tokens.interaction.transition.easing }
      }
    }
  };

  const code = JSON.stringify(sdTokens, null, 2);

  return {
    code,
    filename: 'tokens.json',
    language: 'json'
  };
}
