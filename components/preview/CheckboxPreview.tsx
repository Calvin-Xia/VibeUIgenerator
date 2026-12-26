'use client';

import { useState } from 'react';
import { useFrameValue } from '@/lib/hooks/useFrameValue';
import { getCheckboxStyles } from '@/lib/generator';
import { Check, Circle, Minus } from 'lucide-react';

export function CheckboxPreview() {
  const tokens = useFrameValue((state) => state.tokens);
  const styles = getCheckboxStyles(tokens);
  const Icon = tokens.checkbox.indicatorStyle === 'dot' ? Circle : Check;

  const [checked1, setChecked1] = useState(false);
  const [checked2, setChecked2] = useState(true);

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Checkbox</div>
        <div className="flex flex-col gap-3">
          <label className="flex cursor-pointer items-center gap-3">
            <button
              role="checkbox"
              aria-checked={checked1}
              style={checked1 ? styles.checked : styles.unchecked}
              onClick={() => setChecked1(!checked1)}
              className="active:scale-95"
            >
              {checked1 && (
                <Icon fill={Icon === Circle ? 'currentColor' : 'none'} style={styles.indicator} />
              )}
            </button>
            <span>Unchecked</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <button
              role="checkbox"
              aria-checked={checked2}
              style={checked2 ? styles.checked : styles.unchecked}
              onClick={() => setChecked2(!checked2)}
              className="active:scale-95"
            >
              {checked2 && (
                <Icon fill={Icon === Circle ? 'currentColor' : 'none'} style={styles.indicator} />
              )}
            </button>
            <span>Checked</span>
          </label>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">States</div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div style={styles.disabled}>
              <Icon
                fill={Icon === Circle ? 'currentColor' : 'none'}
                style={styles.disabledIndicator}
              />
            </div>
            <span className="opacity-50">Disabled (Checked)</span>
          </div>
          <div className="flex items-center gap-3">
            <div style={styles.disabled}></div>
            <span className="opacity-50">Disabled (Unchecked)</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Indeterminate</div>
        <div className="flex items-center gap-3">
          <div style={styles.checked}>
            <Minus style={styles.indicator} />
          </div>
          <span>Indeterminate</span>
        </div>
      </div>
    </div>
  );
}
