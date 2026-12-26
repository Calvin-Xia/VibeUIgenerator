import { VibeTokens } from '@/lib/types/tokens';
import { withOpacity, generateGradientStops, readableTextOn } from './color';
import { shadowFromElevation } from './shadow';

// Editing dimensions and typography should never start a layout animation.
export function interactionTransition({ interaction }: VibeTokens) {
  const { duration, easing } = interaction.transition;
  return ['transform', 'filter', 'box-shadow', 'background-color', 'border-color']
    .map((property) => `${property} ${duration}ms ${easing}`)
    .join(', ');
}

export function getHoverShadow({ effects, interaction }: VibeTokens) {
  const { shadow } = effects;
  const boost = interaction.hover.shadowBoost;
  return shadowFromElevation({
    ...shadow,
    elevation: Math.min(24, shadow.elevation * (1 + boost)),
    spread: shadow.spread + 4 * boost,
  });
}

export function getButtonStyles(tokens: VibeTokens): React.CSSProperties {
  const { theme, effects, button } = tokens;
  const buttonVariant = button.variant;

  let buttonBg: string;
  let buttonText: string;
  let buttonBorder: string;

  switch (buttonVariant) {
    case 'solid':
      buttonBg = button.override.bg || theme.palette.accent;
      buttonText =
        button.override.text || readableTextOn(buttonBg, { preferred: theme.palette.text });
      buttonBorder = button.override.border || theme.palette.border;
      break;
    case 'outline':
      buttonBg = 'transparent';
      buttonText = button.override.text || theme.palette.accent;
      buttonBorder = button.override.border || theme.palette.accent;
      break;
    case 'ghost':
      buttonBg = 'transparent';
      buttonText = button.override.text || theme.palette.accent;
      buttonBorder = 'transparent';
      break;
    default:
      buttonBg = theme.palette.accent;
      buttonText = tokens.theme.palette.text;
      buttonBorder = theme.palette.border;
  }

  const actualBorderColor = withOpacity(buttonBorder, effects.border.opacity);
  const mainShadow = shadowFromElevation(effects.shadow);

  const styles: React.CSSProperties = {
    height: button.height,
    padding: `${theme.spacing.paddingY}px ${theme.spacing.paddingX}px`,
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSize,
    fontWeight: theme.typography.fontWeight,
    letterSpacing: `${theme.typography.letterSpacing}em`,
    borderRadius: button.radius,
    border: `${effects.border.width}px solid ${actualBorderColor}`,
    backgroundColor: buttonBg,
    color: buttonText,
    boxShadow: mainShadow,
    transition: interactionTransition(tokens),
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5em',
    outline: 'none',
  };

  if (effects.glass.enabled) {
    styles.backdropFilter = `blur(${effects.glass.blur}px) saturate(${effects.glass.saturation})`;
    styles.WebkitBackdropFilter = `blur(${effects.glass.blur}px) saturate(${effects.glass.saturation})`;
    styles.backgroundColor = withOpacity(buttonBg, effects.glass.opacity);
    styles.border = `${effects.border.width}px solid ${withOpacity(buttonBorder, 0.3)}`;
  }

  return styles;
}

export function getCardStyles(tokens: VibeTokens): React.CSSProperties {
  const { theme, effects, card } = tokens;
  const cardBg = withOpacity(tokens.theme.palette.surface, card.surfaceAlpha);
  const cardBorder = withOpacity(tokens.theme.palette.border, card.borderAlpha);

  const mainShadow = shadowFromElevation(effects.shadow);

  const styles: React.CSSProperties = {
    backgroundColor: cardBg,
    border: `${effects.border.width}px solid ${cardBorder}`,
    borderRadius: card.radius,
    padding: card.padding,
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSize,
    fontWeight: theme.typography.fontWeight,
    letterSpacing: `${theme.typography.letterSpacing}em`,
    color: theme.palette.text,
    boxShadow: mainShadow,
    transition: interactionTransition(tokens),
    display: 'flex',
    flexDirection: 'column',
  };

  if (effects.glass.enabled) {
    styles.backdropFilter = `blur(${effects.glass.blur}px) saturate(${effects.glass.saturation})`;
    styles.WebkitBackdropFilter = `blur(${effects.glass.blur}px) saturate(${effects.glass.saturation})`;
    styles.backgroundColor = withOpacity(cardBg, effects.glass.opacity);
    styles.border = `${effects.border.width}px solid ${withOpacity(cardBorder, 0.3)}`;
  }

  return styles;
}

export function getCanvasStyles(
  tokens:
    | VibeTokens
    | { theme: Pick<VibeTokens['theme'], 'palette'>; effects: VibeTokens['effects'] }
): React.CSSProperties {
  const { theme, effects } = tokens;

  return {
    backgroundColor: theme.palette.bg,
    backgroundImage: effects.gradient.enabled
      ? generateGradientStops(
          effects.gradient.angle,
          effects.gradient.stops.length >= 2
            ? effects.gradient.stops
            : [
                { color: theme.palette.bg, pos: 0 },
                { color: theme.palette.accent, pos: 100 },
              ]
        )
      : 'none',
    transition: 'background-color 300ms ease',
  };
}

export function getInputStyles(tokens: VibeTokens): React.CSSProperties {
  const { theme, effects, input } = tokens;

  return {
    height: input.height,
    padding: `${theme.spacing.paddingY}px ${theme.spacing.paddingX}px`,
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSize,
    fontWeight: theme.typography.fontWeight,
    letterSpacing: `${theme.typography.letterSpacing}em`,
    borderRadius: input.radius,
    border: `${input.borderWidth}px solid ${withOpacity(theme.palette.border, effects.border.opacity)}`,
    backgroundColor: theme.palette.surface,
    color: theme.palette.text,
    outline: 'none',
    transition: interactionTransition(tokens),
    boxShadow: `0 0 0 ${input.focusRingOffset}px ${withOpacity(theme.palette.accent, 0)}`,
  };
}

/**
 * Focused-state styles for an input, mirroring the emitted CSS/React exports so
 * the preview and the generated code show the same ring.
 */
export function getInputFocusStyles(tokens: VibeTokens): React.CSSProperties {
  const { theme, input } = tokens;

  return {
    borderColor: theme.palette.accent,
    boxShadow: `0 0 0 ${input.focusRingWidth + input.focusRingOffset}px ${withOpacity(theme.palette.accent, 0.25)}`,
  };
}

export function getBadgeStyles(tokens: VibeTokens) {
  const { theme, badge } = tokens;
  const statusColors = badge.statusColors;

  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: `${badge.paddingY}px ${badge.paddingX}px`,
    fontFamily: theme.typography.fontFamily,
    fontSize: badge.fontSize,
    fontWeight: badge.fontWeight,
    borderRadius: badge.radius,
    lineHeight: 1,
  };

  const solid = (background: string): React.CSSProperties => ({
    ...baseStyles,
    backgroundColor: background,
    color: readableTextOn(background, { preferred: theme.palette.text }),
  });

  return {
    solid: solid(theme.palette.accent),
    outline: {
      ...baseStyles,
      backgroundColor: 'transparent',
      border: `1px solid ${theme.palette.accent}`,
      color: theme.palette.accent,
    },
    soft: {
      ...baseStyles,
      backgroundColor: withOpacity(theme.palette.accent, 0.1),
      color: theme.palette.accent,
    },
    success: solid(statusColors?.success ?? '#22c55e'),
    error: solid(statusColors?.error ?? '#ef4444'),
    warning: solid(statusColors?.warning ?? '#f59e0b'),
  };
}

export function getAvatarStyles(tokens: VibeTokens) {
  const { theme, avatar } = tokens;

  return {
    container: {
      width: avatar.size,
      height: avatar.size,
      borderRadius: avatar.radius,
      border: `${avatar.borderWidth}px solid ${theme.palette.border}`,
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: avatar.fallbackBg,
    } as React.CSSProperties,
    fallback: {
      color: avatar.fallbackText,
      fontSize: avatar.size * 0.4,
      fontWeight: 600,
      fontFamily: theme.typography.fontFamily,
    } as React.CSSProperties,
  };
}

export function getCheckboxStyles(tokens: VibeTokens) {
  const { theme, checkbox } = tokens;

  const baseBox: React.CSSProperties = {
    width: checkbox.size,
    height: checkbox.size,
    borderRadius: checkbox.radius,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 150ms ease',
  };

  return {
    unchecked: {
      ...baseBox,
      border: `${checkbox.borderWidth}px solid ${theme.palette.border}`,
      backgroundColor: 'transparent',
    },
    checked: {
      ...baseBox,
      border: `${checkbox.borderWidth}px solid ${theme.palette.accent}`,
      backgroundColor: theme.palette.accent,
    },
    disabled: {
      ...baseBox,
      border: `${checkbox.borderWidth}px solid ${theme.palette.border}`,
      backgroundColor: theme.palette.surface,
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    indicator: {
      width: checkbox.checkSize,
      height: checkbox.checkSize,
      color: readableTextOn(theme.palette.accent, { preferred: theme.palette.text }),
    } as React.CSSProperties,
    disabledIndicator: {
      width: checkbox.checkSize,
      height: checkbox.checkSize,
      color: withOpacity(theme.palette.mutedText, 1),
    } as React.CSSProperties,
  };
}
