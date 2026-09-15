'use client';

import { useState } from 'react';
import { useVibeStore } from '@/lib/store/vibeStore';
import { getInputStyles, getInputFocusStyles } from '@/lib/generator';

export function InputPreview() {
  const tokens = useVibeStore(state => state.tokens);
  const version = useVibeStore(state => state.ui.version);
  const styles = getInputStyles(tokens);
  const focusStyles = getInputFocusStyles(tokens);

  const [focused, setFocused] = useState<string | null>(null);

  const styleFor = (id: string): React.CSSProperties =>
    focused === id ? { ...styles, ...focusStyles } : styles;

  const focusProps = (id: string) => ({
    onFocus: () => setFocused(id),
    onBlur: () => setFocused(current => (current === id ? null : current))
  });

  return (
    <div key={version} className="flex flex-col gap-6">
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Default</div>
        <input
          type="text"
          placeholder="Enter text..."
          style={styleFor('default')}
          className="w-full"
          {...focusProps('default')}
        />
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">With Value</div>
        <input
          type="text"
          defaultValue="Hello World"
          style={styleFor('value')}
          className="w-full"
          {...focusProps('value')}
        />
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Disabled</div>
        <input
          type="text"
          placeholder="Disabled input"
          style={{ ...styles, opacity: 0.5, cursor: 'not-allowed' }}
          disabled
          className="w-full"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Focus an input to preview the {tokens.input.focusRingWidth}px focus ring.
      </p>
    </div>
  );
}
