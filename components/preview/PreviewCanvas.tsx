'use client';

import { useRef, useState } from 'react';
import { useVibeStore } from '@/lib/store/vibeStore';
import { CanvasBackground } from './CanvasBackground';
import { ButtonPreview } from './ButtonPreview';
import { CardPreview } from './CardPreview';
import { InputPreview } from './InputPreview';
import { BadgePreview } from './BadgePreview';
import { AvatarPreview } from './AvatarPreview';
import { CheckboxPreview } from './CheckboxPreview';
import { PreviewSwitch } from './PreviewSwitch';
import { ResponsiveFrame } from './ResponsiveFrame';
import { Download, Smartphone } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

const previews = {
  button: ButtonPreview,
  card: CardPreview,
  input: InputPreview,
  badge: BadgePreview,
  avatar: AvatarPreview,
  checkbox: CheckboxPreview,
};

export function PreviewCanvas() {
  const selectedComponent = useVibeStore((state) => state.ui.selectedComponent);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showKit, setShowKit] = useState(false);
  const [responsiveMode, setResponsiveMode] = useState(false);

  const Preview = previews[selectedComponent];
  const canvas = (
    <div
      ref={canvasRef}
      className={cn(
        'relative mx-auto flex min-h-[400px] w-full items-center justify-center overflow-hidden rounded-2xl border shadow-inner',
        showKit ? 'self-start' : 'max-w-2xl'
      )}
    >
      <CanvasBackground />
      {showKit ? (
        <div className="relative grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,310px),1fr))] gap-4 p-4 pb-14">
          {Object.entries(previews).map(([type, Sample]) => (
            <section
              key={type}
              className="border-current/10 min-w-0 space-y-5 rounded-xl border p-3"
            >
              <h3 className="text-xs font-semibold uppercase tracking-widest">{type}</h3>
              <div className="flex justify-center">
                <Sample />
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="relative z-10 flex w-full min-w-0 flex-col items-center p-3 sm:p-6">
          <Preview />
        </div>
      )}
      <span className="absolute bottom-4 right-4 rounded-md bg-black/50 px-2 py-1 text-xs text-white">
        VibeUI Generator
      </span>
    </div>
  );

  const handleExportPNG = async () => {
    if (!canvasRef.current) return;

    setIsExporting(true);
    try {
      const { toPng } = await import('html-to-image');
      if (!canvasRef.current) return;
      const tokens = useVibeStore.getState().tokens;
      const dataUrl = await toPng(canvasRef.current, {
        backgroundColor: tokens.theme.palette.bg,
        pixelRatio: 2,
        skipAutoScale: true,
      });

      const link = document.createElement('a');
      link.download = `vibeui-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();

      toast({ title: 'PNG exported!', description: 'Image downloaded successfully' });
    } catch {
      toast({ title: 'Export failed', variant: 'destructive' });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-background/50 px-4 py-2">
        <PreviewSwitch onSelect={() => setShowKit(false)} />
        <button
          aria-pressed={showKit}
          onClick={() => setShowKit(!showKit)}
          className="rounded-md border px-2 py-1.5 text-sm font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          Full kit
        </button>
        <button
          aria-label="Responsive"
          onClick={() => setResponsiveMode(!responsiveMode)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
            responsiveMode
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary hover:bg-secondary/80'
          )}
        >
          <Smartphone className="h-4 w-4" />
          Responsive
        </button>
        <button
          onClick={handleExportPNG}
          disabled={isExporting}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export PNG
        </button>
      </div>

      <div className="flex flex-1 overflow-auto bg-muted/30 p-4 lg:p-8">
        {responsiveMode ? <ResponsiveFrame>{canvas}</ResponsiveFrame> : canvas}
      </div>
    </div>
  );
}
