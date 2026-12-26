import { converter } from 'culori';
import { hslaToHex } from './color';

const toHsl = converter('hsl');
const offsets = {
  complementary: [0, 180],
  analogous: [-30, 0, 30],
  triadic: [0, 120, 240],
  'split-complementary': [0, 150, 210],
  tetradic: [0, 90, 180, 270],
};
export type PaletteType = keyof typeof offsets | 'monochromatic';

export function generatePalette(hex: string, type: PaletteType, steps = 5): string[] {
  const color = toHsl(hex);
  if (!color) return [hex];
  const hue = Number(color.h ?? 0);
  const saturation = Number(color.s) * 100;
  if (type === 'monochromatic') {
    return Array.from({ length: steps }, (_, i) =>
      hslaToHex(hue, saturation, 20 + (70 * i) / Math.max(1, steps - 1))
    );
  }
  return offsets[type].map((offset) =>
    offset === 0 ? hex : hslaToHex((hue + offset + 360) % 360, saturation, Number(color.l) * 100)
  );
}

export const generateComplementary = (hex: string) => generatePalette(hex, 'complementary');
export const generateAnalogous = (hex: string) => generatePalette(hex, 'analogous');
export const generateTriadic = (hex: string) => generatePalette(hex, 'triadic');
export const generateSplitComplementary = (hex: string) =>
  generatePalette(hex, 'split-complementary');
export const generateTetradic = (hex: string) => generatePalette(hex, 'tetradic');
export const generateMonochromatic = (hex: string, steps = 5) =>
  generatePalette(hex, 'monochromatic', steps);
