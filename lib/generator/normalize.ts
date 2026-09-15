import LZString from 'lz-string';
import { VibeTokens, Preset } from '@/lib/types/tokens';
import { isSixDigitHexColor, normalizeToSixDigitHex } from './color';

const SCHEMA_VERSION = '1.0.0';
const THEME_MODES = new Set(['light', 'dark']);
const BUTTON_VARIANTS = new Set(['solid', 'outline', 'ghost']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cloneTokens(tokens: VibeTokens): VibeTokens {
  return JSON.parse(JSON.stringify(tokens)) as VibeTokens;
}

function assertRecord(value: unknown, path: string): asserts value is Record<string, unknown> {
  if (!isRecord(value)) {
    throw new Error(`${path} must be an object`);
  }
}

function assertString(value: unknown, path: string): asserts value is string {
  if (typeof value !== 'string') {
    throw new Error(`${path} must be a string`);
  }
}

function assertHexColor(value: unknown, path: string): asserts value is string {
  assertString(value, path);
  if (!isSixDigitHexColor(value)) {
    throw new Error(`${path} must be a 6-digit hex color`);
  }
}

function assertNumber(value: unknown, path: string): asserts value is number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new Error(`${path} must be a number`);
  }
}

function assertBoolean(value: unknown, path: string): asserts value is boolean {
  if (typeof value !== 'boolean') {
    throw new Error(`${path} must be a boolean`);
  }
}


function assertOptionalHexColor(value: unknown, path: string): void {
  if (value !== undefined) {
    assertHexColor(value, path);
  }
}

function assertEnum<T extends string>(value: unknown, path: string, allowed: ReadonlySet<T>): asserts value is T {
  if (typeof value !== 'string' || !allowed.has(value as T)) {
    throw new Error(`${path} must be one of ${Array.from(allowed).join(', ')}`);
  }
}

function assertGradientStops(value: unknown, path: string): void {
  if (!Array.isArray(value)) {
    throw new Error(`${path} must be an array`);
  }

  value.forEach((stop, index) => {
    assertRecord(stop, `${path}[${index}]`);
    assertString(stop.color, `${path}[${index}].color`);
    assertNumber(stop.pos, `${path}[${index}].pos`);
  });
}

function normalizeRequiredHexColor(value: string, path: string): string {
  const normalized = normalizeToSixDigitHex(value);
  if (!normalized) {
    throw new Error(`${path} must be a 6-digit hex color`);
  }

  return normalized;
}

function normalizeOptionalHexColor(value: string | undefined, path: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  return normalizeRequiredHexColor(value, path);
}

export function normalizeTokenColors(tokens: VibeTokens): VibeTokens {
  const normalized = cloneTokens(tokens);

  normalized.theme.palette.accent = normalizeRequiredHexColor(normalized.theme.palette.accent, 'theme.palette.accent');
  normalized.theme.palette.accent2 = normalizeOptionalHexColor(normalized.theme.palette.accent2, 'theme.palette.accent2');
  normalized.theme.palette.bg = normalizeRequiredHexColor(normalized.theme.palette.bg, 'theme.palette.bg');
  normalized.theme.palette.surface = normalizeRequiredHexColor(normalized.theme.palette.surface, 'theme.palette.surface');
  normalized.theme.palette.text = normalizeRequiredHexColor(normalized.theme.palette.text, 'theme.palette.text');
  normalized.theme.palette.mutedText = normalizeRequiredHexColor(normalized.theme.palette.mutedText, 'theme.palette.mutedText');
  normalized.theme.palette.border = normalizeRequiredHexColor(normalized.theme.palette.border, 'theme.palette.border');

  normalized.effects.shadow.color = normalizeRequiredHexColor(normalized.effects.shadow.color, 'effects.shadow.color');

  normalized.interaction.hover.lift = Math.abs(normalized.interaction.hover.lift);

  normalized.button.override.bg = normalizeOptionalHexColor(normalized.button.override.bg, 'button.override.bg');
  normalized.button.override.text = normalizeOptionalHexColor(normalized.button.override.text, 'button.override.text');
  normalized.button.override.border = normalizeOptionalHexColor(normalized.button.override.border, 'button.override.border');

  normalized.avatar.fallbackBg = normalizeRequiredHexColor(normalized.avatar.fallbackBg, 'avatar.fallbackBg');
  normalized.avatar.fallbackText = normalizeRequiredHexColor(normalized.avatar.fallbackText, 'avatar.fallbackText');

  // Status colors are user-editable like any other colour, so they must not
  // skip the six-digit hex contract the rest of the palette follows.
  if (normalized.badge.statusColors) {
    normalized.badge.statusColors.success = normalizeRequiredHexColor(
      normalized.badge.statusColors.success,
      'badge.statusColors.success'
    );
    normalized.badge.statusColors.error = normalizeRequiredHexColor(
      normalized.badge.statusColors.error,
      'badge.statusColors.error'
    );
    normalized.badge.statusColors.warning = normalizeRequiredHexColor(
      normalized.badge.statusColors.warning,
      'badge.statusColors.warning'
    );
  }

  return normalized;
}

function tryNormalizeTokens(tokens: unknown): VibeTokens | null {
  try {
    const normalized = normalizeTokenColors(tokens as VibeTokens);
    return validateTokens(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

function getTokenValidationError(tokens: unknown): string | null {
  try {
    assertRecord(tokens, 'tokens');

    assertString(tokens.schemaVersion, 'schemaVersion');
    if (tokens.schemaVersion !== SCHEMA_VERSION) {
      throw new Error(`schemaVersion must equal ${SCHEMA_VERSION}`);
    }

    assertRecord(tokens.theme, 'theme');
    assertEnum(tokens.theme.mode, 'theme.mode', THEME_MODES);

    assertRecord(tokens.theme.palette, 'theme.palette');
    assertHexColor(tokens.theme.palette.accent, 'theme.palette.accent');
    assertOptionalHexColor(tokens.theme.palette.accent2, 'theme.palette.accent2');
    assertHexColor(tokens.theme.palette.bg, 'theme.palette.bg');
    assertHexColor(tokens.theme.palette.surface, 'theme.palette.surface');
    assertHexColor(tokens.theme.palette.text, 'theme.palette.text');
    assertHexColor(tokens.theme.palette.mutedText, 'theme.palette.mutedText');
    assertHexColor(tokens.theme.palette.border, 'theme.palette.border');

    assertRecord(tokens.theme.typography, 'theme.typography');
    assertString(tokens.theme.typography.fontFamily, 'theme.typography.fontFamily');
    assertNumber(tokens.theme.typography.fontSize, 'theme.typography.fontSize');
    assertNumber(tokens.theme.typography.fontWeight, 'theme.typography.fontWeight');
    assertNumber(tokens.theme.typography.letterSpacing, 'theme.typography.letterSpacing');

    assertRecord(tokens.theme.radius, 'theme.radius');
    assertNumber(tokens.theme.radius.baseRadius, 'theme.radius.baseRadius');

    assertRecord(tokens.theme.spacing, 'theme.spacing');
    assertNumber(tokens.theme.spacing.paddingX, 'theme.spacing.paddingX');
    assertNumber(tokens.theme.spacing.paddingY, 'theme.spacing.paddingY');
    assertNumber(tokens.theme.spacing.cardPadding, 'theme.spacing.cardPadding');

    assertRecord(tokens.effects, 'effects');

    assertRecord(tokens.effects.shadow, 'effects.shadow');
    assertNumber(tokens.effects.shadow.elevation, 'effects.shadow.elevation');
    assertNumber(tokens.effects.shadow.softness, 'effects.shadow.softness');
    assertNumber(tokens.effects.shadow.spread, 'effects.shadow.spread');
    assertHexColor(tokens.effects.shadow.color, 'effects.shadow.color');

    assertRecord(tokens.effects.border, 'effects.border');
    assertNumber(tokens.effects.border.width, 'effects.border.width');
    assertNumber(tokens.effects.border.opacity, 'effects.border.opacity');

    assertRecord(tokens.effects.glass, 'effects.glass');
    assertBoolean(tokens.effects.glass.enabled, 'effects.glass.enabled');
    assertNumber(tokens.effects.glass.blur, 'effects.glass.blur');
    assertNumber(tokens.effects.glass.opacity, 'effects.glass.opacity');
    assertNumber(tokens.effects.glass.saturation, 'effects.glass.saturation');

    assertRecord(tokens.effects.gradient, 'effects.gradient');
    assertBoolean(tokens.effects.gradient.enabled, 'effects.gradient.enabled');
    assertNumber(tokens.effects.gradient.angle, 'effects.gradient.angle');
    assertGradientStops(tokens.effects.gradient.stops, 'effects.gradient.stops');

    assertRecord(tokens.effects.noise, 'effects.noise');
    assertBoolean(tokens.effects.noise.enabled, 'effects.noise.enabled');
    assertNumber(tokens.effects.noise.intensity, 'effects.noise.intensity');

    assertRecord(tokens.effects.glow, 'effects.glow');
    assertBoolean(tokens.effects.glow.enabled, 'effects.glow.enabled');
    assertNumber(tokens.effects.glow.size, 'effects.glow.size');
    assertNumber(tokens.effects.glow.opacity, 'effects.glow.opacity');

    assertRecord(tokens.interaction, 'interaction');

    assertRecord(tokens.interaction.transition, 'interaction.transition');
    assertNumber(tokens.interaction.transition.duration, 'interaction.transition.duration');
    assertString(tokens.interaction.transition.easing, 'interaction.transition.easing');

    assertRecord(tokens.interaction.hover, 'interaction.hover');
    assertNumber(tokens.interaction.hover.lift, 'interaction.hover.lift');
    assertNumber(tokens.interaction.hover.brighten, 'interaction.hover.brighten');
    assertNumber(tokens.interaction.hover.shadowBoost, 'interaction.hover.shadowBoost');

    assertRecord(tokens.interaction.active, 'interaction.active');
    assertNumber(tokens.interaction.active.press, 'interaction.active.press');
    assertNumber(tokens.interaction.active.darken, 'interaction.active.darken');

    assertRecord(tokens.button, 'button');
    assertEnum(tokens.button.variant, 'button.variant', BUTTON_VARIANTS);
    assertNumber(tokens.button.height, 'button.height');
    assertNumber(tokens.button.radius, 'button.radius');
    assertRecord(tokens.button.override, 'button.override');
    assertOptionalHexColor(tokens.button.override.bg, 'button.override.bg');
    assertOptionalHexColor(tokens.button.override.text, 'button.override.text');
    assertOptionalHexColor(tokens.button.override.border, 'button.override.border');

    assertRecord(tokens.card, 'card');
    assertNumber(tokens.card.radius, 'card.radius');
    assertNumber(tokens.card.padding, 'card.padding');
    assertNumber(tokens.card.surfaceAlpha, 'card.surfaceAlpha');
    assertNumber(tokens.card.borderAlpha, 'card.borderAlpha');

    assertRecord(tokens.input, 'input');
    assertNumber(tokens.input.height, 'input.height');
    assertNumber(tokens.input.radius, 'input.radius');
    assertNumber(tokens.input.borderWidth, 'input.borderWidth');
    assertNumber(tokens.input.focusRingWidth, 'input.focusRingWidth');
    assertNumber(tokens.input.focusRingOffset, 'input.focusRingOffset');
    assertNumber(tokens.input.placeholderOpacity, 'input.placeholderOpacity');

    assertRecord(tokens.badge, 'badge');
    assertNumber(tokens.badge.radius, 'badge.radius');
    assertNumber(tokens.badge.paddingX, 'badge.paddingX');
    assertNumber(tokens.badge.paddingY, 'badge.paddingY');
    assertNumber(tokens.badge.fontSize, 'badge.fontSize');
    assertNumber(tokens.badge.fontWeight, 'badge.fontWeight');
    assertEnum(tokens.badge.variant, 'badge.variant', new Set(['solid', 'outline', 'soft']));
    if (tokens.badge.statusColors !== undefined) {
      assertRecord(tokens.badge.statusColors, 'badge.statusColors');
      assertHexColor(tokens.badge.statusColors.success, 'badge.statusColors.success');
      assertHexColor(tokens.badge.statusColors.error, 'badge.statusColors.error');
      assertHexColor(tokens.badge.statusColors.warning, 'badge.statusColors.warning');
    }

    assertRecord(tokens.avatar, 'avatar');
    assertNumber(tokens.avatar.size, 'avatar.size');
    assertNumber(tokens.avatar.radius, 'avatar.radius');
    assertNumber(tokens.avatar.borderWidth, 'avatar.borderWidth');
    assertHexColor(tokens.avatar.fallbackBg, 'avatar.fallbackBg');
    assertHexColor(tokens.avatar.fallbackText, 'avatar.fallbackText');

    assertRecord(tokens.checkbox, 'checkbox');
    assertNumber(tokens.checkbox.size, 'checkbox.size');
    assertNumber(tokens.checkbox.radius, 'checkbox.radius');
    assertNumber(tokens.checkbox.borderWidth, 'checkbox.borderWidth');
    assertNumber(tokens.checkbox.checkSize, 'checkbox.checkSize');
    assertEnum(tokens.checkbox.indicatorStyle, 'checkbox.indicatorStyle', new Set(['check', 'dot']));

    return null;
  } catch (error) {
    return error instanceof Error ? error.message : 'Unknown token validation error';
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
  const error = getTokenValidationError(tokens);

  if (error) {
    console.warn(`Invalid tokens schema: ${error}`);
    return false;
  }

  return true;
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
    const exists = recent.some(
      (scheme) => JSON.stringify(scheme) === JSON.stringify(normalized)
    );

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
          tokens
        } as Preset;
      })
      .filter((preset): preset is Preset => preset !== null);

    return validPresets.length > 0 ? validPresets : null;
  } catch {
    return null;
  }
}


