'use client';

import { Smartphone, Tablet, Monitor, Monitor as MonitorWide, RotateCcw } from 'lucide-react';
import { useResponsive, ViewportSize, VIEWPORT_CONFIGS } from '@/lib/hooks/useResponsive';
import { cn } from '@/lib/utils';

interface ResponsiveFrameProps {
  children: React.ReactNode;
}

export function ResponsiveFrame({ children }: ResponsiveFrameProps) {
  const { viewport, setViewport, toggleOrientation, width, height, config } = useResponsive();

  const viewportIcons: Record<ViewportSize, React.ReactNode> = {
    mobile: <Smartphone className="h-4 w-4" />,
    tablet: <Tablet className="h-4 w-4" />,
    desktop: <Monitor className="h-4 w-4" />,
    wide: <MonitorWide className="h-4 w-4" />,
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-1">
          {(Object.keys(VIEWPORT_CONFIGS) as ViewportSize[]).map((size) => (
            <button
              key={size}
              onClick={() => setViewport(size)}
              className={cn(
                'rounded-md p-2 transition-colors',
                viewport === size ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'
              )}
              title={VIEWPORT_CONFIGS[size].label}
            >
              {viewportIcons[size]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {width} × {height}
          </span>
          <button
            onClick={toggleOrientation}
            className="rounded-md p-2 hover:bg-secondary"
            title="Toggle orientation"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-auto p-2">
        <div
          className="relative m-auto shrink-0 overflow-hidden rounded-lg border shadow-lg transition-all"
          style={{
            width,
            height: Math.min(height, 600),
          }}
        >
          {viewport === 'mobile' && (
            <div className="absolute left-1/2 top-0 h-1 w-16 -translate-x-1/2 rounded-b-full bg-foreground/20" />
          )}

          <div
            className="h-full w-full overflow-auto"
            style={{
              fontSize: config.deviceScale > 1 ? '16px' : '14px',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
