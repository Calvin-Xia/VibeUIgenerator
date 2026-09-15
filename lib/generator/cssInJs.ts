import { VibeTokens } from '@/lib/types/tokens';
import { ExportResult } from './export';
import { shadowFromElevation } from './shadow';
import { resolveInteractionMotion } from './interaction';
import { readableTextOn, withOpacity } from './color';

interface ResolvedThemeFields {
  fill: string;
  label: string;
  borderColor: string;
  elevationShadow: string;
  hoverShadow: string;
  hoverTranslateY: number;
  activeTranslateY: number;
}

function resolveFields(tokens: VibeTokens): ResolvedThemeFields {
  const { effects, interaction, button, theme } = tokens;
  const motion = resolveInteractionMotion(interaction);
  const fill = button.override.bg || theme.palette.accent;

  return {
    fill,
    label: button.override.text || readableTextOn(fill, { preferred: theme.palette.text }),
    borderColor: withOpacity(theme.palette.border, effects.border.opacity),
    elevationShadow: shadowFromElevation({
      elevation: effects.shadow.elevation,
      softness: effects.shadow.softness,
      spread: effects.shadow.spread,
      color: effects.shadow.color
    }),
    hoverShadow: shadowFromElevation({
      elevation: Math.min(effects.shadow.elevation + 2, 24),
      softness: effects.shadow.softness,
      spread: effects.shadow.spread + 2,
      color: effects.shadow.color
    }),
    hoverTranslateY: motion.hoverTranslateY,
    activeTranslateY: motion.activeTranslateY
  };
}

function buildThemeObject(tokens: VibeTokens, fields: ResolvedThemeFields): string {
  const { theme, effects, interaction, button } = tokens;

  return `{
    colors: {
      accent: '${theme.palette.accent}',
      background: '${theme.palette.bg}',
      surface: '${theme.palette.surface}',
      text: '${theme.palette.text}',
      mutedText: '${theme.palette.mutedText}',
      border: '${theme.palette.border}',
      onAccent: '${fields.label}'
    },
    typography: {
      fontFamily: '${theme.typography.fontFamily}',
      fontSize: '${theme.typography.fontSize}px',
      fontWeight: ${theme.typography.fontWeight},
      letterSpacing: '${theme.typography.letterSpacing}em'
    },
    spacing: {
      horizontal: '${theme.spacing.paddingX}px',
      vertical: '${theme.spacing.paddingY}px',
      cardPadding: '${theme.spacing.cardPadding}px'
    },
    borderRadius: {
      button: '${button.radius}px',
      card: '${tokens.card.radius}px',
      input: '${tokens.input.radius}px'
    },
    border: {
      width: '${effects.border.width}px',
      color: '${fields.borderColor}'
    },
    shadows: {
      elevation: '${fields.elevationShadow}',
      hover: '${fields.hoverShadow}'
    },
    motion: {
      duration: '${interaction.transition.duration}ms',
      easing: '${interaction.transition.easing}',
      hoverLift: '${fields.hoverTranslateY}px',
      activePress: '${fields.activeTranslateY}px'
    },
    sizes: {
      buttonHeight: '${button.height}px'
    }
  }`;
}

function buildButtonStyles(): string {
  return `display: inline-flex;
  align-items: center;
  justify-content: center;
  height: \${theme.sizes.buttonHeight};
  padding: \${theme.spacing.vertical} \${theme.spacing.horizontal};
  font-family: \${theme.typography.fontFamily};
  font-size: \${theme.typography.fontSize};
  font-weight: \${theme.typography.fontWeight};
  letter-spacing: \${theme.typography.letterSpacing};
  border-radius: \${theme.borderRadius.button};
  background-color: \${theme.colors.accent};
  color: \${theme.colors.onAccent};
  border: \${theme.border.width} solid \${theme.border.color};
  box-shadow: \${theme.shadows.elevation};
  cursor: pointer;
  transition: all \${theme.motion.duration} \${theme.motion.easing};`;
}

function buildHoverAndActive(): string {
  return `&:hover {
    transform: translateY(\${theme.motion.hoverLift});
    box-shadow: \${theme.shadows.hover};
  }

  &:active {
    transform: translateY(\${theme.motion.activePress});
  }`;
}

export function generateStyledComponents(tokens: VibeTokens): ExportResult {
  const fields = resolveFields(tokens);
  const themeObj = buildThemeObject(tokens, fields);
  const buttonStyles = buildButtonStyles();
  const hoverActive = buildHoverAndActive();

  const code = `import styled from 'styled-components';

export const theme = ${themeObj};

export const VibeButton = styled.button\`
  ${buttonStyles}

  ${hoverActive}
\`;

export default theme;
`;

  return {
    code,
    filename: 'vibe-theme.styled.ts',
    language: 'typescript'
  };
}

export function generateEmotion(tokens: VibeTokens): ExportResult {
  const fields = resolveFields(tokens);
  const themeObj = buildThemeObject(tokens, fields);
  const buttonStyles = buildButtonStyles();
  const hoverActive = buildHoverAndActive();

  const code = `import { css } from '@emotion/react';
import styled from '@emotion/styled';

export const theme = ${themeObj};

export const buttonStyles = css\`
  ${buttonStyles}
\`;

export const VibeButton = styled.button\`
  \${buttonStyles}

  ${hoverActive}
\`;

export default theme;
`;

  return {
    code,
    filename: 'vibe-theme.emotion.ts',
    language: 'typescript'
  };
}
