import { converter, formatHex, parse, wcagContrast } from 'culori';

const SIX_DIGIT_HEX_REGEX = /^#[0-9a-f]{6}$/;

const toRgb = converter('rgb');

/** Neutral tones used when picking an automatically readable foreground. */
export const AUTO_CONTRAST_LIGHT = '#ffffff';
export const AUTO_CONTRAST_DARK = '#0f172a';

export function isSixDigitHexColor(value: string): boolean {
  return SIX_DIGIT_HEX_REGEX.test(value);
}

export function normalizeToSixDigitHex(color: string): string | null {
  if (typeof color !== 'string') {
    return null;
  }

  const parsed = parse(color.trim());
  if (!parsed) {
    return null;
  }

  const alpha = typeof parsed.alpha === 'number' ? parsed.alpha : 1;
  if (alpha < 1) {
    return null;
  }

  const hex = formatHex(parsed);
  if (!hex) {
    return null;
  }

  const normalized = hex.toLowerCase();
  return isSixDigitHexColor(normalized) ? normalized : null;
}

export function hexToRgb(color: string): { r: number; g: number; b: number } | null {
  const normalized = normalizeToSixDigitHex(color);
  if (!normalized) {
    return null;
  }

  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16)
  };
}

export function hslaToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (0 <= h && h < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= h && h < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= h && h < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= h && h < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= h && h < 300) {
    r = x; g = 0; b = c;
  } else if (300 <= h && h < 360) {
    r = c; g = 0; b = x;
  }

  const toHex = (value: number) => {
    const hex = Math.round((value + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function clampOpacity(value: number): number {
  if (!Number.isFinite(value)) {
    return 1;
  }

  return Math.min(1, Math.max(0, value));
}

function formatAlpha(value: number): string {
  return String(Math.round(value * 10000) / 10000);
}

/**
 * Applies `opacity` to any CSS color and returns an `rgba()` string.
 *
 * The requested opacity is multiplied into the color's existing alpha, so
 * `withOpacity('rgba(0, 0, 0, 0.8)', 0.5)` yields `rgba(0, 0, 0, 0.4)` rather
 * than silently dropping the request. Unparseable input is returned unchanged
 * so callers can pass through non-color keywords such as `transparent`.
 */
export function withOpacity(color: string, opacity: number): string {
  if (typeof color !== 'string') {
    return color;
  }

  const parsed = parse(color.trim());
  const rgb = parsed ? toRgb(parsed) : undefined;

  if (!rgb || typeof rgb.r !== 'number' || typeof rgb.g !== 'number' || typeof rgb.b !== 'number') {
    return color;
  }

  const sourceAlpha = clampOpacity(typeof rgb.alpha === 'number' ? rgb.alpha : 1);
  const alpha = clampOpacity(opacity) * sourceAlpha;

  // culori exposes rgb channels in the 0..1 range; rgba() needs 0..255.
  const channel = (value: number) => Math.round(Math.min(1, Math.max(0, value)) * 255);

  return `rgba(${channel(rgb.r)}, ${channel(rgb.g)}, ${channel(rgb.b)}, ${formatAlpha(alpha)})`;
}

/**
 * Picks whichever neutral foreground reads better on `background`.
 *
 * This keeps solid-filled surfaces (badges, checkboxes) legible regardless of
 * how light or dark the accent becomes, instead of assuming white always works.
 * When `preferred` is supplied it is honoured as long as it reaches the WCAG AA
 * threshold for normal text, so theme typography stays coherent where possible.
 */
export function readableTextOn(
  background: string,
  options: { light?: string; dark?: string; preferred?: string; minRatio?: number } = {}
): string {
  const light = options.light ?? AUTO_CONTRAST_LIGHT;
  const dark = options.dark ?? AUTO_CONTRAST_DARK;
  const minRatio = options.minRatio ?? 4.5;

  if (options.preferred) {
    const preferredRatio = getContrastRatio(options.preferred, background);
    if (Number.isFinite(preferredRatio) && preferredRatio >= minRatio) {
      return options.preferred;
    }
  }

  const lightRatio = getContrastRatio(light, background);
  const darkRatio = getContrastRatio(dark, background);

  if (!Number.isFinite(lightRatio)) {
    return dark;
  }

  if (!Number.isFinite(darkRatio)) {
    return light;
  }

  return lightRatio >= darkRatio ? light : dark;
}

export function getContrastRatio(foreground: string, background: string): number {
  return wcagContrast(foreground, background);
}

export function getContrastRating(foreground: string, background: string): {
  ratio: number;
  aa: boolean;
  aaa: boolean;
  aaaLarge: boolean;
} {
  const ratio = getContrastRatio(foreground, background);
  return {
    ratio: Math.round(ratio * 100) / 100,
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
    aaaLarge: ratio >= 3
  };
}

export function generateGradientStops(
  angle: number,
  stops: Array<{ color: string; pos: number }>
): string {
  const sorted = [...stops].sort((a, b) => a.pos - b.pos);
  const gradientStops = sorted.map((stop) => `${stop.color} ${stop.pos}%`).join(', ');
  return `linear-gradient(${angle}deg, ${gradientStops})`;
}
