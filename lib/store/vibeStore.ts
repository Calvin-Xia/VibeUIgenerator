import { create } from 'zustand';
import {
  persist,
  createJSONStorage,
  type PersistStorage,
  type StorageValue,
} from 'zustand/middleware';
import { VibeTokens, Preset, ComponentType } from '@/lib/types/tokens';
import { hslaToHex } from '@/lib/generator/color';
import {
  encodeToURL,
  importFromJSON,
  scheduleRecentScheme,
  normalizeTokenColors,
} from '@/lib/generator/normalize';
import {
  HistoryState,
  createHistory,
  pushEntry,
  undo as historyUndo,
  redo as historyRedo,
  getCurrentTokens,
  canUndo as historyCanUndo,
  canRedo as historyCanRedo,
} from './history';

import { DEFAULT_TOKENS } from '@/lib/types/defaults';

function migrateTokens(tokens: Partial<VibeTokens>): VibeTokens {
  const migrated = {
    ...tokens,
    input: tokens.input ?? DEFAULT_TOKENS.input,
    badge: {
      ...(tokens.badge ?? DEFAULT_TOKENS.badge),
      // Built-in presets omit statusColors; backfill it so the nested token path
      // stays writable and preset switching never silently drops the colours.
      statusColors: tokens.badge?.statusColors ?? DEFAULT_TOKENS.badge.statusColors,
    },
    avatar: tokens.avatar ?? DEFAULT_TOKENS.avatar,
    checkbox: tokens.checkbox ?? DEFAULT_TOKENS.checkbox,
  };

  if (
    !migrated.theme ||
    !migrated.effects ||
    !migrated.interaction ||
    !migrated.button ||
    !migrated.card
  ) {
    throw new Error('Missing required token sections');
  }

  return migrated as VibeTokens;
}

interface UIState {
  selectedComponent: ComponentType;
  showBackground: boolean;
  showNoise: boolean;
  showGrid: boolean;
  activeTab: 'inspector' | 'preview' | 'presets' | 'code';
  initialized: boolean;
  version: number;
  history: HistoryState;
}

interface PresetsState {
  builtIn: Preset[];
  saved: Preset[];
  favorites: string[];
}

export interface StoreState {
  tokens: VibeTokens;
  ui: UIState;
  presets: PresetsState;
}

interface PersistedStoreState {
  tokens?: unknown;
  presets?: {
    saved?: unknown;
    favorites?: unknown;
  };
}

function createRNG(seed: number) {
  return function () {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

function cloneValue<T>(value: T): T {
  return structuredClone(value) as T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

// The previous snapshot has already passed the full schema. Only numeric and
// boolean leaves have local invariants. Imported, composite and text values
// always go through the full migration, colour and schema checks.
function normalizeTokensOrNull(
  tokens: unknown,
  edit?: { previous: unknown; value: unknown }
): VibeTokens | null {
  if (
    edit &&
    typeof edit.previous === typeof edit.value &&
    (Number.isFinite(edit.value) || typeof edit.value === 'boolean')
  ) {
    return tokens as VibeTokens;
  }
  try {
    const migrated = migrateTokens(tokens as Partial<VibeTokens>);
    return normalizeTokenColors(migrated);
  } catch {
    return null;
  }
}

function normalizePreset(preset: Preset): Preset | null {
  const normalizedTokens = normalizeTokensOrNull(preset.tokens);
  if (!normalizedTokens) {
    return null;
  }

  return { ...preset, tokens: normalizedTokens };
}

function normalizePersistedPreset(value: unknown): Preset | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'string') return null;
  if (typeof value.name !== 'string') return null;
  if (
    'description' in value &&
    value.description !== undefined &&
    typeof value.description !== 'string'
  )
    return null;
  if ('thumbnail' in value && value.thumbnail !== undefined && typeof value.thumbnail !== 'string')
    return null;
  if ('tags' in value && value.tags !== undefined && !isStringArray(value.tags)) return null;
  if ('isBuiltIn' in value && value.isBuiltIn !== undefined && typeof value.isBuiltIn !== 'boolean')
    return null;
  if ('createdAt' in value && value.createdAt !== undefined && typeof value.createdAt !== 'number')
    return null;

  const normalizedTokens = normalizeTokensOrNull(value.tokens);
  if (!normalizedTokens) {
    return null;
  }

  return {
    ...value,
    isBuiltIn: false,
    tokens: normalizedTokens,
  } as Preset;
}

function sanitizePersistedState(persistedState: unknown, currentState: StoreState): StoreState {
  if (!isRecord(persistedState)) {
    return currentState;
  }

  const persisted = persistedState as PersistedStoreState;

  let tokens = currentState.tokens;
  if (persisted.tokens !== undefined) {
    const normalizedTokens = normalizeTokensOrNull(persisted.tokens);
    if (normalizedTokens) {
      tokens = normalizedTokens;
    } else {
      console.warn('Discarding invalid persisted tokens payload and falling back to defaults.');
      tokens = cloneValue(DEFAULT_TOKENS);
    }
  }

  let saved = currentState.presets.saved;
  let favorites = currentState.presets.favorites;

  if (isRecord(persisted.presets)) {
    const persistedSaved = persisted.presets.saved;
    if (Array.isArray(persistedSaved)) {
      const validSaved = persistedSaved
        .map((preset) => normalizePersistedPreset(preset))
        .filter((preset): preset is Preset => preset !== null);

      if (validSaved.length !== persistedSaved.length) {
        console.warn('Discarded invalid saved presets from persisted store.');
      }

      saved = validSaved;
    }

    if (persisted.presets.favorites !== undefined) {
      favorites = isStringArray(persisted.presets.favorites)
        ? [...new Set(persisted.presets.favorites)]
        : currentState.presets.favorites;
    }
  }

  return {
    ...currentState,
    tokens,
    presets: {
      ...currentState.presets,
      saved,
      favorites,
    },
  };
}

type Snapshot = { tokens: VibeTokens; presets: Pick<PresetsState, 'saved' | 'favorites'> };

// Buffer the object before createJSONStorage serializes it. UI-only changes
// do not dirty the snapshot. Keep the original key and wire format.
function bufferedStorage(): PersistStorage<Snapshot> | undefined {
  const storage = createJSONStorage<Snapshot>(() => localStorage);
  if (!storage) return;
  let last: Snapshot | undefined;
  let pending: StorageValue<Snapshot> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!pending) return;
    try {
      storage?.setItem('vibeui-store', pending);
      pending = undefined;
    } catch {
      console.warn('Unable to save VibeUI changes to local storage.');
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) flush();
    });
  }
  return {
    getItem: (name) => pending ?? storage.getItem(name),
    removeItem(name) {
      pending = last = undefined;
      clearTimeout(timer);
      timer = undefined;
      return storage.removeItem(name);
    },
    setItem(_, value) {
      const { tokens, presets } = value.state;
      const libraryChanged = last
        ? last.presets.saved !== presets.saved || last.presets.favorites !== presets.favorites
        : presets.saved.length > 0 || presets.favorites.length > 0;
      if (!libraryChanged && last?.tokens === tokens) return;
      last = value.state;
      pending = value;
      if (libraryChanged) flush();
      else timer ??= setTimeout(flush, 200);
    },
  };
}

function initialHistory(tokens: VibeTokens) {
  return pushEntry(createHistory(), tokens, 'Initial styles', { immutable: true });
}

export const useVibeStore = create<StoreState>()(
  persist(
    (): StoreState => ({
      tokens: cloneValue(DEFAULT_TOKENS),
      ui: {
        selectedComponent: 'button',
        showBackground: true,
        showNoise: false,
        showGrid: false,
        activeTab: 'inspector',
        initialized: false,
        version: 0,
        history: initialHistory(DEFAULT_TOKENS),
      },
      presets: {
        builtIn: [],
        saved: [],
        favorites: [],
      },
    }),
    {
      name: 'vibeui-store',
      storage: bufferedStorage(),
      partialize: (state) => ({
        tokens: state.tokens,
        presets: {
          saved: state.presets.saved,
          favorites: state.presets.favorites,
        },
      }),
      merge: (persistedState, currentState) => sanitizePersistedState(persistedState, currentState),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.ui.history = initialHistory(state.tokens);
          state.ui.initialized = true;
        }
      },
    }
  )
);

export const createActions = (
  set: (partial: Partial<StoreState> | ((state: StoreState) => Partial<StoreState>)) => void,
  get: () => StoreState
) => {
  // Reuse the path segments throughout a drag.
  let lastPath = '';
  let keys: string[] = [];
  let leaf = '';
  function commit(tokens: VibeTokens, description: string, coalesceKey?: string) {
    const { ui } = get();
    const history = pushEntry(ui.history, tokens, description, { coalesceKey, immutable: true });
    set({ tokens, ui: { ...ui, version: ui.version + 1, history } });
    scheduleRecentScheme(tokens);
  }

  return {
    setToken(path: string, value: unknown) {
      const { tokens } = get();
      if (path !== lastPath) {
        lastPath = path;
        keys = path.split('.');
        leaf = keys.pop()!;
      }
      const next = { ...tokens };
      let target: Record<string, unknown> = next;
      let schema: unknown = DEFAULT_TOKENS;
      for (const key of keys) {
        if (!isRecord(schema) || !Object.hasOwn(schema, key)) return;
        schema = schema[key];
        const child = target[key];
        if (!isRecord(child)) return;
        target = target[key] = { ...child };
      }
      if (!isRecord(schema) || !Object.hasOwn(schema, leaf)) return;
      if (path === 'interaction.hover.lift' && typeof value === 'number') value = Math.abs(value);
      const previous = target[leaf];
      if (Object.is(previous, value) && path !== 'theme.radius.baseRadius') return;
      target[leaf] = value;
      if (path === 'theme.radius.baseRadius' && typeof value === 'number') {
        next.button = { ...tokens.button, radius: Math.min(Math.max(value - 4, 0), 32) };
        next.card = { ...tokens.card, radius: Math.min(Math.max(value + 4, 0), 48) };
      }
      const normalized = normalizeTokensOrNull(next, { previous, value });
      if (normalized) commit(normalized, `Changed ${path}`, path);
    },

    applyPreset(preset: Preset) {
      const tokens = normalizeTokensOrNull(preset.tokens);
      if (tokens) commit(tokens, `Applied preset: ${preset.name}`);
    },

    randomize: (seed?: number) => {
      const rng = seed !== undefined ? createRNG(seed) : Math.random;
      const newTokens = cloneValue(DEFAULT_TOKENS);

      const randomColor = () => {
        const hue = Math.floor(rng() * 360);
        const sat = 50 + Math.floor(rng() * 30);
        const light = 45 + Math.floor(rng() * 20);
        return hslaToHex(hue, sat, light);
      };

      newTokens.theme.palette.accent = randomColor();
      newTokens.effects.shadow.elevation = Math.floor(rng() * 20);
      newTokens.effects.glass.enabled = rng() > 0.5;
      newTokens.effects.glow.enabled = rng() > 0.5;
      newTokens.button.radius = 4 + Math.floor(rng() * 12);
      newTokens.card.radius = 8 + Math.floor(rng() * 16);

      const tokens = normalizeTokensOrNull(newTokens);
      if (tokens) commit(tokens, 'Randomized styles');
    },

    exportJSON: () => JSON.stringify(get().tokens, null, 2),

    importJSON(json: string) {
      const tokens = normalizeTokensOrNull(importFromJSON(json));
      if (tokens) commit(tokens, 'Imported JSON');
      return !!tokens;
    },

    getShareURL: () => {
      const tokens = get().tokens;
      const encoded = encodeToURL(tokens);
      return `${typeof window !== 'undefined' ? window.location.origin : ''}/?s=${encoded}`;
    },

    loadFromURL(tokens: VibeTokens) {
      const normalized = normalizeTokensOrNull(tokens);
      if (normalized) commit(normalized, 'Loaded from URL');
    },

    reset: () => commit(cloneValue(DEFAULT_TOKENS), 'Reset to defaults'),

    setBuiltIn: (presets: Preset[]) => {
      const normalizedPresets = presets
        .map((preset) => normalizePreset(preset))
        .filter((preset): preset is Preset => preset !== null);

      if (normalizedPresets.length !== presets.length) {
        console.warn('Discarded invalid built-in presets during load.');
      }

      set((state) => ({
        presets: { ...state.presets, builtIn: normalizedPresets },
      }));
    },

    addSavedPreset: (preset: Preset) => {
      const normalizedPreset = normalizePreset(preset);
      if (!normalizedPreset) {
        console.warn('Discarding invalid saved preset.');
        return;
      }

      set((state) => ({
        presets: { ...state.presets, saved: [normalizedPreset, ...state.presets.saved] },
      }));
    },

    removeSavedPreset: (id: string) => {
      set((state) => ({
        presets: {
          ...state.presets,
          saved: state.presets.saved.filter((preset) => preset.id !== id),
        },
      }));
    },

    toggleFavorite: (id: string) => {
      set((state) => ({
        presets: {
          ...state.presets,
          favorites: state.presets.favorites.includes(id)
            ? state.presets.favorites.filter((favoriteId) => favoriteId !== id)
            : [...state.presets.favorites, id],
        },
      }));
    },

    isFavorite: (id: string) => {
      return get().presets.favorites.includes(id);
    },

    exportPresets: () => {
      const state = get();
      const exportData = {
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        presets: state.presets.saved,
      };
      return JSON.stringify(exportData, null, 2);
    },

    exportAllPresets: () => {
      const state = get();
      const exportData = {
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        presets: [...state.presets.builtIn, ...state.presets.saved],
      };
      return JSON.stringify(exportData, null, 2);
    },

    importPresets: (json: string) => {
      try {
        const data = JSON.parse(json);

        if (!data.version || !Array.isArray(data.presets)) {
          console.warn('Invalid preset import format');
          return false;
        }

        const validPresets = data.presets
          .map((preset: Preset) => normalizePersistedPreset(preset))
          .filter((preset: Preset | null): preset is Preset => preset !== null);

        if (validPresets.length === 0) {
          console.warn('No valid presets found in import');
          return false;
        }

        const { saved, builtIn } = get().presets;
        const existingIds = new Set([...saved, ...builtIn].map((p) => p.id));
        const newPresets = validPresets.filter((p: Preset) => {
          if (existingIds.has(p.id)) return false;
          existingIds.add(p.id);
          return true;
        });

        if (newPresets.length === 0) {
          console.warn('All imported presets already exist');
          return false;
        }

        set((state) => ({
          presets: {
            ...state.presets,
            saved: [...newPresets, ...state.presets.saved],
          },
        }));

        return true;
      } catch (error) {
        console.error('Failed to import presets:', error);
        return false;
      }
    },

    setSelectedComponent: (component: ComponentType) => {
      set((state) => ({
        ui: { ...state.ui, selectedComponent: component },
      }));
    },

    setActiveTab: (tab: UIState['activeTab']) => {
      set((state) => ({
        ui: { ...state.ui, activeTab: tab },
      }));
    },

    toggleBackground: () => {
      set((state) => ({
        ui: { ...state.ui, showBackground: !state.ui.showBackground },
      }));
    },

    toggleNoise: () => {
      set((state) => ({
        ui: { ...state.ui, showNoise: !state.ui.showNoise },
      }));
    },

    toggleGrid: () => {
      set((state) => ({
        ui: { ...state.ui, showGrid: !state.ui.showGrid },
      }));
    },

    undo: () => {
      const state = get();
      const newHistory = historyUndo(state.ui.history);
      const tokens = getCurrentTokens(newHistory);

      if (tokens && newHistory !== state.ui.history) {
        scheduleRecentScheme(tokens);
        set({
          tokens,
          ui: { ...state.ui, version: state.ui.version + 1, history: newHistory },
        });
      }
    },

    redo: () => {
      const state = get();
      const newHistory = historyRedo(state.ui.history);
      const tokens = getCurrentTokens(newHistory);

      if (tokens && newHistory !== state.ui.history) {
        scheduleRecentScheme(tokens);
        set({
          tokens,
          ui: { ...state.ui, version: state.ui.version + 1, history: newHistory },
        });
      }
    },

    canUndo: () => {
      return historyCanUndo(get().ui.history);
    },

    canRedo: () => {
      return historyCanRedo(get().ui.history);
    },
  };
};

const actions = createActions(useVibeStore.setState, useVibeStore.getState);

export function useActions() {
  return actions;
}

export { DEFAULT_TOKENS };
