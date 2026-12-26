import { describe, expect, it } from 'vitest';
import { getButtonStyles, getCardStyles, generateCSSVariables } from '@/lib/generator';
import { validateTokens, importFromJSON } from '@/lib/generator/normalize';
import { loadPresets } from '@/lib/presets/builtIn';
import { mixTokens, densities, shapes } from '@/lib/presets/mix';

describe('preset mixer', () => {
  it('produces distinct, valid preview styles and CSS for every combination', () => {
    const themes = loadPresets();
    const rendered = new Set<string>();
    const css = new Set<string>();
    for (const colors of themes) {
      for (const material of themes) {
        for (const shape of shapes) {
          for (const density of densities) {
            const tokens = mixTokens(colors.tokens, material.tokens, shape, density);
            if (!validateTokens(tokens)) throw new Error('Invalid combination');
            rendered.add(JSON.stringify([getButtonStyles(tokens), getCardStyles(tokens)]));
            css.add(generateCSSVariables(tokens).code);
          }
        }
      }
    }
    const count = themes.length ** 2 * shapes.length * densities.length;
    expect(count).toBeGreaterThanOrEqual(1200);
    expect(rendered.size).toBe(count);
    expect(css.size).toBe(count);
    for (const { tokens } of themes) expect(importFromJSON(JSON.stringify(tokens))).not.toBeNull();
  });
});
