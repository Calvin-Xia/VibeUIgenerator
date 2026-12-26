'use client';

import { useMemo, useState } from 'react';
import { strToU8, zipSync } from 'fflate';
import { useVibeStore, useActions } from '@/lib/store/vibeStore';
import { componentTypes, type ComponentType } from '@/lib/types/tokens';
import {
  formats,
  formatKeys,
  generateExport,
  generateKit,
  type ExportFormat,
} from '@/lib/generator';
import { toast } from '@/components/ui/use-toast';
import { SyntaxHighlighter } from './SyntaxHighlighter';
import { Download, Copy } from 'lucide-react';

function download(filename: string, data: BlobPart) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([data]));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function OutputPanel({ initial = 'css' }: { initial?: ExportFormat }) {
  const tokens = useVibeStore((state) => state.tokens);
  const component = useVibeStore((state) => state.ui.selectedComponent);
  const actions = useActions();
  const [format, setFormat] = useState(initial);
  const result = useMemo(
    () => generateExport(tokens, format, component),
    [tokens, format, component]
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.code);
      toast({ title: 'Copied ' + result.filename });
    } catch {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  }

  function downloadAll(wholeKit: boolean) {
    const files: Record<string, Uint8Array> = {};
    for (const { filename, code } of generateKit(tokens, component, wholeKit)) {
      files[filename] = strToU8(code);
    }
    files[result.filename] = strToU8(result.code);
    const zip = zipSync(files, { level: 0 });
    download(`vibe-${wholeKit ? 'kit' : component}.zip`, new Uint8Array(zip));
  }

  return (
    <section className="flex min-h-0 w-full flex-col gap-3 overflow-auto p-4 text-sm">
      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Component"
          className="rounded-md border bg-background p-2 capitalize"
          value={component}
          onChange={(e) => actions.setSelectedComponent(e.target.value as ComponentType)}
        >
          {componentTypes.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
        <select
          aria-label="Format"
          className="min-w-0 flex-1 rounded-md border bg-background p-2"
          value={format}
          onChange={(e) => setFormat(e.target.value as ExportFormat)}
        >
          {formatKeys.map((key) => (
            <option key={key} value={key}>
              {formats[key].label}
            </option>
          ))}
        </select>
      </div>
      <div className="min-w-0 rounded-lg border bg-muted/30">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3 text-xs">
          <span className="font-mono">{result.filename}</span>
          <div className="flex gap-4">
            <button className="flex items-center gap-1" onClick={copy}>
              <Copy size={14} /> Copy
            </button>
            <button
              className="flex items-center gap-1"
              onClick={() => download(result.filename, result.code)}
            >
              <Download size={14} /> Download
            </button>
          </div>
        </div>
        <div className="flex max-h-[50dvh] overflow-auto font-mono text-xs leading-6">
          <pre
            aria-hidden
            className="sticky left-0 select-none border-r bg-muted p-3 text-right text-muted-foreground"
          >
            {result.code
              .split('\n')
              .map((_, i) => i + 1)
              .join('\n')}
          </pre>
          <SyntaxHighlighter
            key={format + component}
            code={result.code}
            language={result.language}
            className="min-w-fit p-3"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          className="rounded-md bg-primary px-3 py-2 text-primary-foreground"
          onClick={() => downloadAll(false)}
        >
          All {formatKeys.length} formats · ZIP
        </button>
        <button className="rounded-md border px-3 py-2" onClick={() => downloadAll(true)}>
          All components · ZIP
        </button>
      </div>
    </section>
  );
}
