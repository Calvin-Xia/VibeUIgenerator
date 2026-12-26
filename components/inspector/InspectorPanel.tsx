'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { useFrameValue } from '@/lib/hooks/useFrameValue';
import { useActions, useVibeStore, type StoreState } from '@/lib/store/vibeStore';
import { getContrastRating } from '@/lib/generator';
import { ColorPickerRow } from './ColorPickerRow';
import { SliderRow } from './SliderRow';
import { ToggleRow } from './ToggleRow';
import { SelectRow } from './SelectRow';
import { TextRow } from './TextRow';
import { AccessibilityHint } from './AccessibilityHint';
import { AnimationEditor } from './AnimationEditor';
import { PaletteGenerator } from './PaletteGenerator';

function Section({
  title,
  children,
  badge,
}: {
  title: string;
  children: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <Accordion.Item value={title}>
      <Accordion.Trigger className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-secondary/50">
        {title}
        {badge ?? <span className="text-muted-foreground">⌄</span>}
      </Accordion.Trigger>
      <Accordion.Content className="vibe-scroll space-y-3 overflow-hidden px-4 pb-4 data-[state=open]:animate-accordion-down">
        {children}
      </Accordion.Content>
    </Accordion.Item>
  );
}

function Contrast() {
  const fg = useFrameValue((s) => s.tokens.theme.palette.text);
  const bg = useFrameValue((s) => s.tokens.theme.palette.bg);
  const info = getContrastRating(fg, bg);
  return (
    <Section
      title="Accessibility"
      badge={
        <span className={info.aa ? 'text-green-600' : 'text-amber-600'}>
          {info.aa && 'AA '}
          {info.ratio}:1
        </span>
      }
    >
      <AccessibilityHint contrast={info} />
    </Section>
  );
}

type FieldProps = {
  path: string;
  label: string;
  range?: [number, number, number];
  unit?: string;
  options?: string[];
  children?: React.ReactNode;
};

// Subscribe at the leaf so dragging one slider does not render the other controls.
function Field({ path, label, range, unit, options, children }: FieldProps) {
  const actions = useActions();
  const select = ({ tokens }: StoreState) => {
    const field = path
      .split('.')
      .reduce<unknown>(
        (obj, key) => (obj && typeof obj === 'object' ? Reflect.get(obj, key) : undefined),
        tokens
      );
    return field ?? tokens.theme.palette.accent;
  };
  const value = useFrameValue(select);
  const onChange = (next: unknown) => actions.setToken(path, next);
  if (range && typeof value === 'number') {
    const [min, max, step] = range;
    return (
      <SliderRow
        currentValue={() => Number(select(useVibeStore.getState()))}
        {...{ label, value, min, max, step, unit, onChange }}
      />
    );
  }
  if (typeof value === 'boolean') {
    return (
      <>
        <ToggleRow label={label} checked={value} onChange={onChange} />
        {value && children}
      </>
    );
  }
  if (typeof value !== 'string') return null;
  if (options)
    return (
      <SelectRow
        {...{ label, value, onChange }}
        options={options.map((value) => ({
          value,
          label: value[0].toUpperCase() + value.slice(1),
        }))}
      />
    );
  if (path === 'theme.typography.fontFamily')
    return (
      <TextRow
        label={label}
        value={value}
        onCommit={onChange}
        placeholder="Inter, ui-sans-serif, system-ui"
        hint="CSS font stack applied to every generated component."
        validate={(v) =>
          !v
            ? 'Font family cannot be empty.'
            : /[;{}<>]/.test(v)
              ? 'Remove CSS control characters.'
              : null
        }
      />
    );
  return <ColorPickerRow {...{ label, value, onChange }} />;
}

export function InspectorPanel() {
  const presetColors = [
    '#6366f1',
    '#8b5cf6',
    '#ec4899',
    '#f43f5e',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#14b8a6',
    '#06b6d4',
    '#3b82f6',
    '#1e293b',
    '#64748b',
    '#94a3b8',
    '#e2e8f0',
    '#f1f5f9',
    '#ffffff',
    '#000000',
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <datalist id="vibe-colors">
        {presetColors.map((color) => (
          <option key={color} value={color} />
        ))}
      </datalist>
      <div className="border-b p-4">
        <h2 className="font-semibold">Inspector</h2>
        <p className="text-xs text-muted-foreground">Customize your vibe</p>
      </div>
      <div className="vibe-scroll flex-1 overflow-y-auto">
        <Accordion.Root
          type="multiple"
          defaultValue={['Theme', 'Effects', 'Button']}
          className="divide-y"
        >
          <Contrast />
          <Section title="Theme">
            <Field path="theme.mode" label="Mode" options={['light', 'dark']} />
            <div className="mt-4 text-xs font-medium text-muted-foreground">Palette</div>
            <Field path="theme.palette.accent" label="Accent" />
            <Field path="theme.palette.accent2" label="Accent 2" />
            <Field path="theme.palette.bg" label="Background" />
            <Field path="theme.palette.surface" label="Surface" />
            <Field path="theme.palette.text" label="Text" />
            <Field path="theme.palette.mutedText" label="Muted Text" />
            <Field path="theme.palette.border" label="Border" />
            <div className="text-xs font-medium text-muted-foreground">Typography</div>
            <Field path="theme.typography.fontFamily" label="Font Family" />
            <Field
              path="theme.typography.fontSize"
              label="Font Size"
              range={[10, 24, 1]}
              unit="px"
            />
            <Field path="theme.typography.fontWeight" label="Font Weight" range={[300, 700, 100]} />
            <Field
              path="theme.typography.letterSpacing"
              label="Letter Spacing"
              range={[-0.05, 0.5, 0.01]}
              unit="em"
            />
            <Field
              path="theme.radius.baseRadius"
              label="Base Radius"
              range={[0, 32, 1]}
              unit="px"
            />
          </Section>
          <Section title="Spacing &amp; Border">
            <div className="text-xs font-medium text-muted-foreground">Spacing</div>
            <Field path="theme.spacing.paddingX" label="Padding X" range={[4, 48, 2]} unit="px" />
            <Field path="theme.spacing.paddingY" label="Padding Y" range={[2, 32, 1]} unit="px" />
            <Field
              path="theme.spacing.cardPadding"
              label="Card Padding"
              range={[8, 64, 2]}
              unit="px"
            />
            <div className="text-xs font-medium text-muted-foreground">Border</div>
            <Field path="effects.border.width" label="Border Width" range={[0, 6, 1]} unit="px" />
            <Field path="effects.border.opacity" label="Border Opacity" range={[0, 1, 0.05]} />
          </Section>
          <Section title="Effects">
            <div className="text-xs font-medium text-muted-foreground">Shadow</div>
            <Field path="effects.shadow.elevation" label="Elevation" range={[0, 24, 1]} />
            <Field path="effects.shadow.softness" label="Softness" range={[0, 1, 0.05]} />
            <Field path="effects.shadow.spread" label="Spread" range={[-8, 8, 1]} unit="px" />
            <Field path="effects.shadow.color" label="Shadow Color" />
            <div className="text-xs font-medium text-muted-foreground">Glass</div>
            <Field path="effects.glass.enabled" label="Enabled">
              <Field path="effects.glass.blur" label="Blur" range={[0, 24, 1]} unit="px" />
              <Field path="effects.glass.opacity" label="Opacity" range={[0, 1, 0.05]} />
              <Field path="effects.glass.saturation" label="Saturation" range={[0, 3, 0.1]} />
            </Field>
            <div className="text-xs font-medium text-muted-foreground">Glow</div>
            <Field path="effects.glow.enabled" label="Enabled">
              <Field path="effects.glow.size" label="Size" range={[0, 60, 1]} unit="px" />
              <Field path="effects.glow.opacity" label="Opacity" range={[0, 1, 0.05]} />
            </Field>
            <div className="text-xs font-medium text-muted-foreground">Gradient</div>
            <Field path="effects.gradient.enabled" label="Enabled">
              <Field path="effects.gradient.angle" label="Angle" range={[0, 360, 1]} unit="°" />
            </Field>
            <div className="text-xs font-medium text-muted-foreground">Noise</div>
            <Field path="effects.noise.enabled" label="Enabled">
              <Field path="effects.noise.intensity" label="Intensity" range={[0, 0.3, 0.01]} />
            </Field>
          </Section>
          <Section title="Button">
            <Field path="button.variant" label="Variant" options={['solid', 'outline', 'ghost']} />
            <Field path="button.height" label="Height" range={[32, 80, 4]} unit="px" />
            <Field path="button.radius" label="Radius" range={[0, 32, 1]} unit="px" />
          </Section>
          <Section title="Animation">
            <AnimationEditor />
            <Field
              path="interaction.transition.duration"
              label="Duration"
              range={[50, 500, 10]}
              unit="ms"
            />
            <Field path="interaction.hover.lift" label="Lift" range={[0, 12, 1]} unit="px" />
            <Field path="interaction.hover.brighten" label="Brighten" range={[0, 0.5, 0.01]} />
            <Field path="interaction.hover.shadowBoost" label="Shadow Boost" range={[0, 1, 0.05]} />
            <div className="text-xs font-medium text-muted-foreground">Active</div>
            <Field path="interaction.active.press" label="Press" range={[0, 8, 1]} unit="px" />
            <Field path="interaction.active.darken" label="Darken" range={[0, 0.4, 0.01]} />
          </Section>
          <Section title="Color Palette">
            <PaletteGenerator />
          </Section>
          <Section title="Card">
            <Field path="card.radius" label="Radius" range={[0, 48, 1]} unit="px" />
            <Field path="card.padding" label="Padding" range={[8, 48, 4]} unit="px" />
            <Field path="card.surfaceAlpha" label="Surface Opacity" range={[0, 1, 0.05]} />
            <Field path="card.borderAlpha" label="Border Opacity" range={[0, 1, 0.05]} />
          </Section>
          <Section title="Input">
            <Field path="input.height" label="Height" range={[32, 56, 4]} unit="px" />
            <Field path="input.radius" label="Radius" range={[0, 24, 1]} unit="px" />
            <Field path="input.borderWidth" label="Border Width" range={[0, 4, 1]} unit="px" />
            <Field
              path="input.focusRingWidth"
              label="Focus Ring Width"
              range={[0, 8, 1]}
              unit="px"
            />
            <Field
              path="input.focusRingOffset"
              label="Focus Ring Offset"
              range={[0, 8, 1]}
              unit="px"
            />
            <Field
              path="input.placeholderOpacity"
              label="Placeholder Opacity"
              range={[0, 1, 0.05]}
            />
          </Section>
          <Section title="Badge">
            <Field path="badge.variant" label="Variant" options={['solid', 'outline', 'soft']} />
            <Field path="badge.radius" label="Radius" range={[0, 9999, 1]} unit="px" />
            <Field path="badge.fontSize" label="Font Size" range={[10, 18, 1]} unit="px" />
            <Field path="badge.fontWeight" label="Font Weight" range={[400, 700, 100]} />
            <Field path="badge.paddingX" label="Padding X" range={[4, 24, 2]} unit="px" />
            <Field path="badge.paddingY" label="Padding Y" range={[2, 12, 1]} unit="px" />
            <div className="text-xs font-medium text-muted-foreground">Status Colors</div>
            <Field path="badge.statusColors.success" label="Success" />
            <Field path="badge.statusColors.error" label="Error" />
            <Field path="badge.statusColors.warning" label="Warning" />
          </Section>
          <Section title="Avatar">
            <Field path="avatar.size" label="Size" range={[24, 80, 4]} unit="px" />
            <Field path="avatar.radius" label="Radius" range={[0, 9999, 1]} unit="px" />
            <Field path="avatar.borderWidth" label="Border Width" range={[0, 6, 1]} unit="px" />
            <Field path="avatar.fallbackBg" label="Fallback Background" />
            <Field path="avatar.fallbackText" label="Fallback Text" />
          </Section>
          <Section title="Checkbox">
            <Field path="checkbox.size" label="Size" range={[16, 32, 2]} unit="px" />
            <Field path="checkbox.radius" label="Radius" range={[0, 16, 1]} unit="px" />
            <Field path="checkbox.borderWidth" label="Border Width" range={[1, 4, 1]} unit="px" />
            <Field path="checkbox.checkSize" label="Check Size" range={[8, 24, 2]} unit="px" />
            <Field
              path="checkbox.indicatorStyle"
              label="Indicator Style"
              options={['check', 'dot']}
            />
          </Section>
        </Accordion.Root>
      </div>
    </div>
  );
}
