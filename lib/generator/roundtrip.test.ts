import { transformSync } from 'esbuild';
import { componentTypes } from '@/lib/types/tokens';
import { describe, expect, it } from 'vitest';

import {
  generateAllExports,
  generateKit,
  generateHTMLSnippets,
  type ExportFormat,
} from '@/lib/generator/export';
import { generateJSONTokens } from '@/lib/generator/export';
import {
  importFromJSON,
  encodeToURL,
  decodeFromURL,
  validateTokens,
} from '@/lib/generator/normalize';
import {
  getBadgeStyles,
  getCheckboxStyles,
  getInputFocusStyles,
  getInputStyles,
} from '@/lib/generator';
import { getContrastRatio, withOpacity } from '@/lib/generator/color';
import { DEFAULT_TOKENS } from '@/lib/store/vibeStore';
import type { VibeTokens } from '@/lib/types/tokens';

function cloneTokens(): VibeTokens {
  return JSON.parse(JSON.stringify(DEFAULT_TOKENS)) as VibeTokens;
}

const ALL_FORMATS: ExportFormat[] = [
  'react',
  'vue',
  'html',
  'tailwind',
  'css',
  'json',
  'figma',
  'styleDictionary',
  'styledComponents',
  'emotion',
];

describe('JSON token export', () => {
  it('round-trips through the importer', () => {
    // Regression: the export omitted input/badge/avatar/checkbox, so the file
    // the app produced could not be read back by its own importer.
    const exported = generateJSONTokens(DEFAULT_TOKENS).code;
    const reimported = importFromJSON(exported);

    expect(reimported).not.toBeNull();
    expect(reimported?.input).toEqual(DEFAULT_TOKENS.input);
    expect(reimported?.badge).toEqual(DEFAULT_TOKENS.badge);
    expect(reimported?.avatar).toEqual(DEFAULT_TOKENS.avatar);
    expect(reimported?.checkbox).toEqual(DEFAULT_TOKENS.checkbox);
    expect(reimported?.theme).toEqual(DEFAULT_TOKENS.theme);
    expect(reimported?.effects).toEqual(DEFAULT_TOKENS.effects);
    expect(reimported?.interaction).toEqual(DEFAULT_TOKENS.interaction);
  });

  it('emits every VibeTokens group', () => {
    const payload = JSON.parse(generateJSONTokens(DEFAULT_TOKENS).code) as Record<string, unknown>;

    for (const group of [
      'theme',
      'effects',
      'interaction',
      'button',
      'card',
      'input',
      'badge',
      'avatar',
      'checkbox',
    ]) {
      expect(payload).toHaveProperty(group);
    }
    expect(payload.schemaVersion).toBe('1.0.0');
  });
});

describe('export format fidelity', () => {
  it('produces every advertised format with a unique filename', () => {
    const exports = generateAllExports(DEFAULT_TOKENS);

    expect(Object.keys(exports).sort()).toEqual([...ALL_FORMATS].sort());

    const filenames = new Set<string>();
    for (const format of ALL_FORMATS) {
      expect(exports[format].code.length, `${format} produced empty output`).toBeGreaterThan(0);
      filenames.add(exports[format].filename);
    }

    expect(filenames.size).toBe(ALL_FORMATS.length);
  });

  it('reacts to a token change in every format', () => {
    const before = generateAllExports(DEFAULT_TOKENS);
    const changed = cloneTokens();
    changed.theme.palette.accent = '#ff0000';
    changed.effects.shadow.color = '#00ff00';
    changed.effects.border.width = 4;
    const after = generateAllExports(changed);

    for (const format of ALL_FORMATS) {
      if (format === 'json') {
        // JSON embeds a generatedAt timestamp, so compare the payload itself.
        const strip = (raw: string) => {
          const parsed = JSON.parse(raw) as Record<string, unknown>;
          delete parsed.generatedAt;
          return JSON.stringify(parsed);
        };
        expect(strip(after.json.code), 'json ignored the token change').not.toBe(
          strip(before.json.code)
        );
        continue;
      }

      expect(after[format].code, `${format} ignored the token change`).not.toBe(
        before[format].code
      );
    }
  });

  it('derives shadow colors from tokens instead of hardcoded black', () => {
    const changed = cloneTokens();
    changed.effects.shadow.color = '#00ff00';

    const code = generateAllExports(changed);

    // Softness/elevation produce alpha values, so match the channel signature.
    expect(code.tailwind.code).toContain('rgba(0, 255, 0');
    expect(code.tailwind.code).not.toContain('rgba(0,0,0');
    expect(code.figma.code).toContain('rgba(0, 255, 0');
    expect(code.styleDictionary.code).toContain('rgba(0, 255, 0');
    expect(code.emotion.code).toContain('rgba(0, 255, 0');
    expect(code.styledComponents.code).toContain('rgba(0, 255, 0');
  });

  it('keeps the CSS variable export free of a hardcoded dark palette', () => {
    const light = cloneTokens();
    light.theme.mode = 'light';
    light.theme.palette.bg = '#ffffee';

    const css = generateAllExports(light).css.code;

    expect(css).toContain('--v-background: #ffffee;');
    expect(css).not.toContain('#0f172a');
    expect(css).toContain('color-scheme: light;');
  });

  it('exposes component tokens as CSS variables', () => {
    const css = generateAllExports(DEFAULT_TOKENS).css.code;

    for (const variable of [
      '--v-input-radius',
      '--v-input-focus-ring-width',
      '--v-badge-radius',
      '--v-avatar-size',
      '--v-checkbox-size',
      '--v-shadow-color',
      '--v-card-surface',
    ]) {
      expect(css, `${variable} missing from CSS export`).toContain(variable);
    }
  });
});

describe('preview and export parity', () => {
  it('shows the same focus ring the exported components use', () => {
    const tokens = cloneTokens();
    tokens.input.focusRingWidth = 4;
    tokens.input.focusRingOffset = 3;

    const rest = getInputStyles(tokens).boxShadow;
    const focus = getInputFocusStyles(tokens).boxShadow;
    const html = generateHTMLSnippets(tokens, 'input').code;

    // The HTML export reserves an offset-sized spacer when unfocused and grows
    // to width+offset when focused; the preview must match both.
    expect(rest).toBe(`0 0 0 3px ${withOpacity(tokens.theme.palette.accent, 0)}`);
    expect(focus).toBe(`0 0 0 ${4 + 3}px ${withOpacity(tokens.theme.palette.accent, 0.25)}`);
    expect(html).toContain(
      `box-shadow: 0 0 0 ${4 + 3}px ${withOpacity(tokens.theme.palette.accent, 0.25)};`
    );
  });
});

describe('solid-surface foregrounds', () => {
  it('uses a readable badge label on a light accent', () => {
    const tokens = cloneTokens();
    tokens.theme.palette.accent = '#fde047';

    const { solid } = getBadgeStyles(tokens);
    const color = String(solid.color);

    expect(color).not.toBe('#ffffff');
    expect(getContrastRatio(color, '#fde047')).toBeGreaterThanOrEqual(4.5);
  });

  it('uses a readable checkbox indicator on the accent fill', () => {
    const tokens = cloneTokens();
    tokens.theme.palette.accent = '#fde047';

    const { indicator } = getCheckboxStyles(tokens);
    const color = String(indicator.color);

    expect(getContrastRatio(color, '#fde047')).toBeGreaterThanOrEqual(4.5);
  });

  it('honours custom status colors on the badge variants', () => {
    const tokens = cloneTokens();
    tokens.badge.statusColors = {
      success: '#14532d',
      error: '#7f1d1d',
      warning: '#78350f',
    };

    const styles = getBadgeStyles(tokens);

    expect(styles.success.backgroundColor).toBe('#14532d');
    expect(styles.error.backgroundColor).toBe('#7f1d1d');
    expect(styles.warning.backgroundColor).toBe('#78350f');
  });
});

describe('generated source syntax', () => {
  it.each(componentTypes)(
    'parses exported %s sources including glass and quoted fonts',
    (component) => {
      const tokens = cloneTokens();
      tokens.theme.typography.fontFamily = "'Open Sans', sans-serif";
      tokens.effects.glass.enabled = true;
      const files = generateAllExports(tokens, component);
      const vueScript = files.vue.code.split('</script>')[0].split('<script setup lang="ts">')[1];
      for (const code of [
        files.react.code,
        vueScript,
        files.emotion.code,
        files.styledComponents.code,
        files.tailwind.code,
      ]) {
        expect(() => transformSync(code, { loader: 'tsx' })).not.toThrow();
      }
    }
  );
});

describe('delivery contracts', () => {
  it('packages three files per component and seven shared files', () => {
    const names = generateKit(DEFAULT_TOKENS, 'avatar', true).map((file) => file.filename);
    expect(names).toHaveLength(25);
    expect(new Set(names).size).toBe(25);
    for (const type of componentTypes) expect(names).toContain(`vibe${type}.tsx`);
  });

  it('round-trips optional colours and rejects invalid nested fields', () => {
    const tokens = cloneTokens();
    delete tokens.theme.palette.accent2;
    tokens.button.override.text = '#343434';
    expect(decodeFromURL(encodeToURL(tokens))).toEqual(tokens);
    expect(validateTokens({ ...tokens, card: {} })).toBe(false);
    expect(validateTokens({ ...tokens, theme: { ...tokens.theme, mode: 'sepia' } })).toBe(false);
    expect(validateTokens({ ...tokens, badge: { ...tokens.badge, statusColors: {} } })).toBe(false);
    tokens.effects.gradient.stops[0].pos = Infinity;
    expect(validateTokens(tokens)).toBe(false);
  });
});
