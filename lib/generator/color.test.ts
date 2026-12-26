import { generatePalette } from './palette';
import { describe, expect, it } from 'vitest';

import {
  getContrastRatio,
  hexToRgb,
  normalizeToSixDigitHex,
  readableTextOn,
  withOpacity,
} from '@/lib/generator/color';

describe('color normalization', () => {
  it('normalizes supported CSS colors to six-digit hex', () => {
    expect(normalizeToSixDigitHex('#ABCDEF')).toBe('#abcdef');
    expect(normalizeToSixDigitHex('hsl(0, 100%, 50%)')).toBe('#ff0000');
    expect(normalizeToSixDigitHex('rgb(0, 128, 255)')).toBe('#0080ff');
  });

  it('rejects invalid or alpha-bearing colors', () => {
    expect(normalizeToSixDigitHex('not-a-color')).toBeNull();
    expect(normalizeToSixDigitHex('rgba(255, 0, 0, 0.5)')).toBeNull();
    expect(normalizeToSixDigitHex('hsla(120, 100%, 50%, 0.5)')).toBeNull();
  });

  it('parses legacy colors when deriving rgb and rgba output', () => {
    expect(hexToRgb('hsl(120, 100%, 50%)')).toEqual({ r: 0, g: 255, b: 0 });
    expect(withOpacity('rgb(255, 0, 0)', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
  });
});

describe('withOpacity', () => {
  it('emits 0-255 channels for six-digit hex input', () => {
    expect(withOpacity('#1e293b', 0.4)).toBe('rgba(30, 41, 59, 0.4)');
  });

  it('composites the requested opacity into an existing alpha', () => {
    // Regression: semi-transparent input used to be returned untouched, so the
    // requested opacity was silently dropped (glass opacity had no effect).
    expect(withOpacity('rgba(30, 41, 59, 0.8)', 0.4)).toBe('rgba(30, 41, 59, 0.32)');
    expect(withOpacity('rgba(255, 255, 255, 0.5)', 0.5)).toBe('rgba(255, 255, 255, 0.25)');
  });

  it('clamps out-of-range opacity and keeps opaque colors intact', () => {
    expect(withOpacity('#ffffff', 2)).toBe('rgba(255, 255, 255, 1)');
    expect(withOpacity('#ffffff', -1)).toBe('rgba(255, 255, 255, 0)');
  });

  it('passes through values it cannot parse', () => {
    expect(withOpacity('not-a-color', 0.5)).toBe('not-a-color');
  });
});

describe('readableTextOn', () => {
  it('prefers the supplied foreground when it already passes AA', () => {
    expect(readableTextOn('#ffffff', { preferred: '#1e293b' })).toBe('#1e293b');
  });

  it('falls back to a neutral tone when the preferred color fails AA', () => {
    const chosen = readableTextOn('#ffffff', { preferred: '#f8fafc' });

    expect(chosen).not.toBe('#f8fafc');
    expect(getContrastRatio(chosen, '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });

  it('returns light text on dark backgrounds and dark text on light ones', () => {
    expect(readableTextOn('#0f172a')).toBe('#ffffff');
    expect(readableTextOn('#f8fafc')).toBe('#0f172a');
  });

  it('picks a legible color for a light accent instead of assuming white', () => {
    // White on this accent is only ~1.6:1, which fails WCAG AA.
    const chosen = readableTextOn('#fde047');

    expect(chosen).toBe('#0f172a');
    expect(getContrastRatio(chosen, '#fde047')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('colour harmonies', () => {
  it('retains the input lightness when rotating hue', () => {
    expect(generatePalette('#ff0000', 'triadic')).toEqual(['#ff0000', '#00ff00', '#0000ff']);
    expect(generatePalette('#808080', 'complementary')).toEqual(['#808080', '#808080']);
  });
});
