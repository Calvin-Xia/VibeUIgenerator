'use client';

import { useState } from 'react';

interface TextRowProps {
  label: string;
  value: string;
  placeholder?: string;
  hint?: string;
  /** Reject the value and revert; return an error string to show inline. */
  validate?: (value: string) => string | null;
  onCommit: (value: string) => void;
}

export function TextRow({ label, value, placeholder, hint, validate, onCommit }: TextRowProps) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState(value);

  // Adjusting state during render (rather than in an effect) is React's
  // recommended way to reset a draft when the underlying value changes.
  if (lastValue !== value) {
    setLastValue(value);
    setDraft(value);
    setError(null);
  }

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed === value) {
      setError(null);
      return;
    }

    const message = validate?.(trimmed) ?? null;
    if (message) {
      setError(message);
      return;
    }

    setError(null);
    onCommit(trimmed);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">{label}</label>
      <input
        type="text"
        value={draft}
        placeholder={placeholder}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          }
          if (event.key === 'Escape') {
            setDraft(value);
            setError(null);
          }
        }}
        className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
