'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { useVibeStore, useActions } from '@/lib/store/vibeStore';
import { decodeFromURL, decodePresetsFromURL } from '@/lib/generator/normalize';
import { loadPresets } from '@/lib/presets/builtIn';
import { toast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

let lastInvalidShareWarning: string | null = null;

function AppContent() {
  const searchParams = useSearchParams();
  const initialized = useVibeStore((state) => state.ui.initialized);
  const actions = useActions();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const encoded = searchParams.get('s');
      if (encoded) {
        const decoded = decodeFromURL(encoded);
        if (decoded) {
          actions.loadFromURL(decoded);
          lastInvalidShareWarning = null;
        } else if (lastInvalidShareWarning !== encoded) {
          lastInvalidShareWarning = encoded;
          toast({
            title: 'Invalid share link',
            description: 'This link contains an invalid or incomplete token payload.',
            variant: 'destructive',
          });
        }
      } else {
        lastInvalidShareWarning = null;
      }

      const presets = useVibeStore.getState().presets;
      if (!presets.builtIn || presets.builtIn.length === 0) {
        actions.setBuiltIn(loadPresets());
      }

      const presetsParam = searchParams.get('presets');
      if (presetsParam) {
        const decodedPresets = decodePresetsFromURL(presetsParam);
        if (decodedPresets && decodedPresets.length > 0) {
          if (
            actions.importPresets(JSON.stringify({ version: '1.0.0', presets: decodedPresets }))
          ) {
            toast({ title: 'Imported presets from shared link' });
          }
        }
      }
    } catch (error) {
      console.error('Failed to initialize:', error);
    } finally {
      setLoading(false);
      useVibeStore.setState((state) => ({ ui: { ...state.ui, initialized: true } }));
    }
  }, [searchParams, actions]);

  return initialized && !loading ? <AppShell /> : <LoadingFallback />;
}

function LoadingFallback() {
  return (
    <div className="flex h-dvh items-center justify-center">
      <Loader2 aria-label="Loading" className="animate-spin" />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <AppContent />
    </Suspense>
  );
}
