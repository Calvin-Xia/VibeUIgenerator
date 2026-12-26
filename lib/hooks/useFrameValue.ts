import { useSyncExternalStore } from 'react';
import { useVibeStore, type StoreState } from '@/lib/store/vibeStore';

// Store writes, undo, copy and save stay synchronous. Visual subscribers only
// need the newest token snapshot at the next browser paint.
const views = new Set<() => void>();
let unsubscribe: (() => void) | undefined;
let frame: number | undefined;

function subscribe(notify: () => void) {
  views.add(notify);
  unsubscribe ??= useVibeStore.subscribe((state, prev) => {
    if (state.tokens === prev.tokens || frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      views.forEach((update) => update());
    });
  });
  return () => {
    views.delete(notify);
    if (!views.size) {
      unsubscribe?.();
      unsubscribe = undefined;
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
    }
  };
}

export function useFrameValue<T>(select: (state: StoreState) => T): T {
  return useSyncExternalStore(subscribe, () => select(useVibeStore.getState()));
}
