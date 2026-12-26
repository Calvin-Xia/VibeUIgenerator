'use client';

import { lazy, Suspense, useSyncExternalStore } from 'react';
import { useVibeStore, useActions } from '@/lib/store/vibeStore';
import { InspectorPanel } from '@/components/inspector';
import { PreviewCanvas } from '@/components/preview';
import { PresetPanel } from '@/components/presets';
import { Settings2, Eye, Code2, Palette } from 'lucide-react';

const OutputPanel = lazy(() =>
  import('@/components/output').then((m) => ({ default: m.OutputPanel }))
);
const tabs = [
  ['inspector', Settings2],
  ['preview', Eye],
  ['presets', Palette],
  ['code', Code2],
] as const;

function subscribe(notify: () => void) {
  const query = matchMedia('(min-width: 1024px)');
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

export function MainLayout() {
  const desktop = useSyncExternalStore(
    subscribe,
    () => matchMedia('(min-width: 1024px)').matches,
    () => false
  );
  const tab = useVibeStore((state) => state.ui.activeTab);
  const actions = useActions();

  return (
    <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <nav className="flex justify-evenly border-b py-1 lg:hidden">
        {tabs.map(([name, Icon]) => (
          <button
            key={name}
            onClick={() => actions.setActiveTab(name)}
            aria-pressed={name === tab}
            className="flex flex-col items-center gap-1 rounded-md px-3 py-1.5 text-xs capitalize aria-pressed:bg-secondary"
          >
            <Icon size={16} />
            {name}
          </button>
        ))}
      </nav>
      {(desktop || tab === 'inspector') && (
        <aside className="flex min-h-0 flex-1 flex-col border-r bg-card lg:w-80 lg:flex-none">
          <InspectorPanel />
        </aside>
      )}
      {(desktop || tab === 'preview') && <PreviewCanvas />}
      {(desktop || tab === 'presets') && (
        <aside className="min-h-0 flex-1 border-l bg-card lg:w-80 lg:flex-none">
          <PresetPanel />
        </aside>
      )}
      {!desktop && tab === 'code' && (
        <Suspense fallback="Loading code…">
          <OutputPanel />
        </Suspense>
      )}
    </main>
  );
}
