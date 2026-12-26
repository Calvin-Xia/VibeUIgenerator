'use client';

import { useState, useEffect } from 'react';
import { useVibeStore } from '@/lib/store/vibeStore';
import { cn } from '@/lib/utils';

interface SyntaxHighlighterProps {
  code: string;
  language: string;
  className?: string;
}

export function SyntaxHighlighter({ code, language, className }: SyntaxHighlighterProps) {
  const [highlightedCode, setHighlightedCode] = useState<{ source: string; html: string }>();
  const isDarkMode = useVibeStore((state) => state.tokens.theme.mode === 'dark');

  useEffect(() => {
    let mounted = true;

    import('@/lib/generator/highlight')
      .then(({ highlightCode }) => (mounted ? highlightCode(code, language, isDarkMode) : ''))
      .then((html) => {
        if (mounted && html) {
          setHighlightedCode({ source: code, html });
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [code, language, isDarkMode]);

  if (highlightedCode?.source !== code) {
    return <code className={cn('whitespace-pre text-xs leading-[24px]', className)}>{code}</code>;
  }

  return (
    <div
      className={cn('shiki-container', className)}
      dangerouslySetInnerHTML={{ __html: highlightedCode.html }}
      style={{
        fontFamily:
          'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        fontSize: '12px',
        lineHeight: '24px',
      }}
    />
  );
}
