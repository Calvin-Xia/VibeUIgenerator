import LZString from 'lz-string';
import { VibeTokens, Preset } from '@/lib/types/tokens';
import { isSixDigitHexColor, normalizeToSixDigitHex } from './color';

import { DEFAULT_TOKENS } from '@/lib/types/defaults';

const choices: Record<string, readonly string[]> = {
  schemaVersion: [DEFAULT_TOKENS.schemaVersion],
  'theme.mode': ['light', 'dark'],
  'button.variant': ['solid', 'outline', 'ghost'],
  'badge.variant': ['solid', 'outline', 'soft'],
  'checkbox.indicatorStyle': ['check', 'dot'],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Use the token template for group structure and scalar types. Keep optional
// and constrained fields explicit. Normalization never mutates its input.
function check(value: unknown, template: unknown, path: string, normalize: boolean): unknown {
  if (
    value === undefined &&
    (template === undefined || path === 'theme.palette.accent2' || path === 'badge.statusColors')
  ) {
    return undefined;
  }
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) throw new Error(`${path} must be an array`);
    for (const stop of value) {
      if (
        !isRecord(stop) ||
        typeof stop.color !== 'string' ||
        /[;{}<>]/.test(stop.color) ||
        !Number.isFinite(stop.pos)
      )
        throw new Error(`Invalid stop in ${path}`);
    }
    return value;
  }
  if (isRecord(template)) {
    if (!isRecord(value)) throw new Error(`${path} must be an object`);
    for (const [key, sample] of Object.entries(template)) {
      const child = path ? `${path}.${key}` : key;
      const result = check(value[key], sample, child, normalize);
      if (normalize && result !== undefined) value[key] = result;
    }
    return value;
  }
  if (template === undefined || (typeof template === 'string' && isSixDigitHexColor(template))) {
    const color = normalize && typeof value === 'string' ? normalizeToSixDigitHex(value) : value;
    if (typeof color !== 'string' || !isSixDigitHexColor(color)) {
      throw new Error(`${path} must be a 6-digit hex color`);
    }
    return color;
  }
  if (
    typeof value !== typeof template ||
    (typeof value === 'number' && !Number.isFinite(value)) ||
    (typeof value === 'string' && choices[path] && !choices[path].includes(value))
  ) {
    throw new Error(`Invalid value for ${path}`);
  }
  if (typeof value === 'string') {
    if (path === 'theme.typography.fontFamily' && (!value.trim() || /[;{}<>\r\n]/.test(value))) {
      throw new Error('Invalid font family');
    }
    if (path === 'interaction.transition.easing' && !/^[a-z0-9.,%() +\-]+$/i.test(value)) {
      throw new Error('Invalid easing');
    }
  }
  return normalize && path === 'interaction.hover.lift' && typeof value === 'number'
    ? Math.abs(value)
    : value;
}

export function normalizeTokenColors(tokens: VibeTokens): VibeTokens {
  const copy = structuredClone(tokens);
  check(copy, DEFAULT_TOKENS, '', true);
  return copy;
}

function tryNormalizeTokens(tokens: unknown): VibeTokens | null {
  try {
    return normalizeTokenColors(tokens as VibeTokens);
  } catch {
    return null;
  }
}

export function encodeToURL(tokens: VibeTokens): string {
  const json = JSON.stringify(tokens);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return compressed;
}

export function decodeFromURL(encoded: string): VibeTokens | null {
  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(encoded);
    if (!decompressed) return null;

    const tokens = JSON.parse(decompressed) as unknown;
    return tryNormalizeTokens(tokens);
  } catch (error) {
    console.error('Failed to decode URL:', error);
    return null;
  }
}

export function validateTokens(tokens: unknown): tokens is VibeTokens {
  try {
    check(tokens, DEFAULT_TOKENS, '', false);
    return true;
  } catch {
    return false;
  }
}

export function importFromJSON(json: string): VibeTokens | null {
  try {
    const tokens = JSON.parse(json) as unknown;
    return tryNormalizeTokens(tokens);
  } catch {
    return null;
  }
}

function getRecentSchemes(): VibeTokens[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem('vibeui:recentSchemes');
    if (!stored) return [];

    const schemes = JSON.parse(stored) as unknown[];
    return schemes
      .map((scheme) => tryNormalizeTokens(scheme))
      .filter((scheme): scheme is VibeTokens => scheme !== null)
      .slice(0, 10);
  } catch {
    return [];
  }
}

export function addRecentScheme(tokens: VibeTokens): void {
  if (typeof window === 'undefined') return;

  try {
    const normalized = tryNormalizeTokens(tokens);
    if (!normalized) {
      return;
    }

    const recent = getRecentSchemes();
    const serialized = JSON.stringify(normalized);
    const exists = recent.some((scheme) => JSON.stringify(scheme) === serialized);

    if (!exists) {
      const updated = [normalized, ...recent].slice(0, 10);
      localStorage.setItem('vibeui:recentSchemes', JSON.stringify(updated));
    }
  } catch (error) {
    console.error('Failed to save recent scheme:', error);
  }
}

const RECENT_SCHEME_DELAY_MS = 800;

let pendingRecentScheme: VibeTokens | null = null;
let recentSchemeTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Throttled variant of {@link addRecentScheme} for interactive edits.
 *
 * Dragging a slider fires many updates per second; writing every one of them
 * meant a synchronous localStorage read + parse + stringify + write per frame.
 * This defers the write until edits settle. Call {@link flushRecentScheme} to
 * force it (tests, or before unloading the page).
 */
export function scheduleRecentScheme(tokens: VibeTokens): void {
  if (typeof window === 'undefined') return;

  pendingRecentScheme = tokens;

  if (recentSchemeTimer !== null) {
    return;
  }

  recentSchemeTimer = setTimeout(() => {
    recentSchemeTimer = null;
    flushRecentScheme();
  }, RECENT_SCHEME_DELAY_MS);
}

/** Immediately persists any scheme queued by {@link scheduleRecentScheme}. */
export function flushRecentScheme(): void {
  if (recentSchemeTimer !== null) {
    clearTimeout(recentSchemeTimer);
    recentSchemeTimer = null;
  }

  const pending = pendingRecentScheme;
  pendingRecentScheme = null;

  if (pending) {
    addRecentScheme(pending);
  }
}

export function encodePresetsToURL(presets: Preset[]): string {
  const data = JSON.stringify(presets);
  return LZString.compressToEncodedURIComponent(data);
}

export function decodePresetsFromURL(encoded: string): Preset[] | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;

    const presets = JSON.parse(json) as unknown;
    if (!Array.isArray(presets)) return null;

    const validPresets = presets
      .map((preset: unknown) => {
        if (!isRecord(preset)) return null;
        if (typeof preset.id !== 'string') return null;
        if (typeof preset.name !== 'string') return null;

        const tokens = tryNormalizeTokens((preset as Record<string, unknown>).tokens);
        if (!tokens) return null;

        return {
          ...preset,
          tokens,
        } as Preset;
      })
      .filter((preset): preset is Preset => preset !== null);

    return validPresets.length > 0 ? validPresets : null;
  } catch {
    return null;
  }
}
