'use client';

import { lazy, Suspense, useState } from 'react';
import { useVibeStore, useActions } from '@/lib/store/vibeStore';
import { toast } from '@/components/ui/use-toast';
import {
  Sun,
  Moon,
  Share2,
  Save,
  Palette,
  ChevronDown,
  Wand2,
  Code2,
  Menu,
  X,
  Undo2,
  Redo2,
} from 'lucide-react';

const ExportModal = lazy(() =>
  import('@/components/output').then((m) => ({ default: m.ExportModal }))
);

export function TopBar() {
  const mode = useVibeStore((state) => state.tokens.theme.mode);
  const builtInPresets = useVibeStore((state) => state.presets.builtIn);
  const canUndo = useVibeStore((state) => state.ui.history.currentIndex > 0);
  const canRedo = useVibeStore(
    (state) => state.ui.history.currentIndex < state.ui.history.entries.length - 1
  );
  const actions = useActions();

  const [showPresets, setShowPresets] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const copyShareLink = async () => {
    const url = actions.getShareURL();
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link copied!', description: 'Share URL copied to clipboard' });
    } catch {
      toast({ title: 'Failed to copy', variant: 'destructive' });
    }
  };

  const handleRandomize = () => {
    actions.randomize();
    toast({ title: 'Randomized!', description: 'New random vibe generated' });
  };

  const handlePresetClick = (presetId: string) => {
    const preset = builtInPresets.find((p) => p.id === presetId);
    if (preset) {
      actions.applyPreset(preset);
      toast({ title: `Applied: ${preset.name}`, description: preset.description });
    }
    setShowPresets(false);
  };

  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Palette className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="text-lg font-semibold tracking-tight">VibeUI Generator</span>
      </div>

      <div className="hidden items-center gap-2 md:flex">
        <button
          onClick={handleRandomize}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary/80"
        >
          <Wand2 className="h-4 w-4" />
          Randomize
        </button>

        <div className="ml-1 flex items-center gap-1 border-l pl-2">
          <button
            onClick={() => actions.undo()}
            disabled={!canUndo}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => actions.redo()}
            disabled={!canRedo}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowPresets(!showPresets)}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary/80"
          >
            <Save className="h-4 w-4" />
            Presets
            <ChevronDown className="h-3 w-3" />
          </button>

          {showPresets && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowPresets(false)} />
              <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-lg border bg-card shadow-lg">
                <div className="vibe-scroll max-h-80 overflow-y-auto p-2">
                  <div className="mb-2 px-2 text-xs font-medium text-muted-foreground">
                    Built-in
                  </div>
                  {builtInPresets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handlePresetClick(preset.id)}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-secondary"
                    >
                      <div
                        className="h-6 w-6 rounded border"
                        style={{
                          background: preset.tokens.theme.palette.accent,
                          borderColor: preset.tokens.theme.palette.border,
                        }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <button
          onClick={copyShareLink}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary/80"
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>

        <button
          onClick={() => setShowExportModal(true)}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Code2 className="h-4 w-4" />
          Export
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          aria-label="Menu"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors hover:bg-secondary md:hidden"
        >
          {showMobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
        <button
          aria-label="Toggle theme"
          onClick={() => actions.setToken('theme.mode', mode === 'light' ? 'dark' : 'light')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors hover:bg-secondary"
        >
          {mode === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      {showExportModal && (
        <Suspense fallback={<span role="status">Loading…</span>}>
          <ExportModal onClose={() => setShowExportModal(false)} />
        </Suspense>
      )}

      {showMobileMenu && (
        <div className="absolute left-0 right-0 top-14 z-50 border-b bg-card shadow-lg md:hidden">
          <div className="flex flex-col gap-2 p-4">
            <button
              onClick={() => {
                handleRandomize();
                setShowMobileMenu(false);
              }}
              className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium hover:bg-secondary"
            >
              <Wand2 className="h-4 w-4" />
              Randomize
            </button>
            <button
              onClick={() => {
                copyShareLink();
                setShowMobileMenu(false);
              }}
              className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium hover:bg-secondary"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
            <button
              onClick={() => {
                setShowExportModal(true);
                setShowMobileMenu(false);
              }}
              className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              <Code2 className="h-4 w-4" />
              Export Code
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
