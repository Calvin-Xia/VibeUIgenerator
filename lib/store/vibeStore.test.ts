import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Preset, VibeTokens } from '@/lib/types/tokens';
import type { StoreState } from '@/lib/store/vibeStore';
import { createHistory } from '@/lib/store/history';

const localStorageMock = {
  getItem: vi.fn(() => null),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  key: vi.fn(() => null),
  length: 0,
};

let storeModule: typeof import('@/lib/store/vibeStore');

function cloneTokens<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createTestHarness(initialTokens?: VibeTokens) {
  let state: StoreState = {
    tokens: cloneTokens(initialTokens ?? storeModule.DEFAULT_TOKENS),
    ui: {
      selectedComponent: 'button',
      showBackground: true,
      showNoise: false,
      showGrid: false,
      activeTab: 'inspector',
      initialized: true,
      version: 0,
      history: createHistory(),
    },
    presets: {
      builtIn: [],
      saved: [],
      favorites: [],
    },
  };

  const set = (
    partial: Partial<StoreState> | ((currentState: StoreState) => Partial<StoreState>)
  ) => {
    const nextState = typeof partial === 'function' ? partial(state) : partial;
    state = {
      ...state,
      ...nextState,
      tokens: nextState.tokens ?? state.tokens,
      ui: nextState.ui ?? state.ui,
      presets: nextState.presets ?? state.presets,
    };
  };

  return {
    actions: storeModule.createActions(set, () => state),
    getState: () => state,
  };
}

beforeAll(async () => {
  vi.stubGlobal('localStorage', localStorageMock);
  storeModule = await import('@/lib/store/vibeStore');
});

afterAll(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.clearAllMocks();
  localStorageMock.getItem.mockReturnValue(null);
});

describe('vibe store color normalization', () => {
  it('stores a six-digit hex accent when randomize runs with a seed', () => {
    const { actions, getState } = createTestHarness();

    actions.randomize(42);

    expect(getState().tokens.theme.palette.accent).toMatch(/^#[0-9a-f]{6}$/);
    expect(getState().tokens.theme.palette.accent.startsWith('hsl')).toBe(false);
  });

  it('normalizes hex-contract colors in setToken before committing state', () => {
    const { actions, getState } = createTestHarness();

    actions.setToken('theme.palette.accent', 'hsl(0, 100%, 50%)');
    actions.setToken('effects.shadow.color', 'rgb(0, 255, 0)');

    expect(getState().tokens.theme.palette.accent).toBe('#ff0000');
    expect(getState().tokens.effects.shadow.color).toBe('#00ff00');
  });

  it('normalizes legacy preset colors during applyPreset', () => {
    const legacyTokens = cloneTokens(storeModule.DEFAULT_TOKENS);
    legacyTokens.theme.palette.accent = 'rgb(255, 0, 0)';
    legacyTokens.theme.palette.bg = 'hsl(0, 0%, 100%)';
    legacyTokens.effects.shadow.color = 'hsl(240, 100%, 50%)';
    legacyTokens.button.override.text = 'rgb(0, 0, 0)';

    const legacyPreset: Preset = {
      id: 'legacy-preset',
      name: 'Legacy Preset',
      tokens: legacyTokens,
    };

    const { actions, getState } = createTestHarness();
    actions.applyPreset(legacyPreset);

    expect(getState().tokens.theme.palette.accent).toBe('#ff0000');
    expect(getState().tokens.theme.palette.bg).toBe('#ffffff');
    expect(getState().tokens.effects.shadow.color).toBe('#0000ff');
    expect(getState().tokens.button.override.text).toBe('#000000');
  });

  it('normalizes legacy negative hover lift values during applyPreset', () => {
    const legacyTokens = cloneTokens(storeModule.DEFAULT_TOKENS);
    legacyTokens.interaction.hover.lift = -6;

    const legacyPreset: Preset = {
      id: 'legacy-hover-lift',
      name: 'Legacy Hover Lift',
      tokens: legacyTokens,
    };

    const { actions, getState } = createTestHarness();
    actions.applyPreset(legacyPreset);

    expect(getState().tokens.interaction.hover.lift).toBe(6);
  });
});

describe('nested token paths', () => {
  it('writes nested badge status colors', () => {
    const { actions, getState } = createTestHarness();

    actions.setToken('badge.statusColors.success', '#123456');
    actions.setToken('badge.statusColors.error', 'rgb(255, 0, 0)');

    expect(getState().tokens.badge.statusColors?.success).toBe('#123456');
    expect(getState().tokens.badge.statusColors?.error).toBe('#ff0000');
  });

  it('backfills status colors for presets that omit them', () => {
    // Built-in presets never define statusColors; without a backfill the nested
    // path above would be unwritable after applying one.
    const presetTokens = cloneTokens(storeModule.DEFAULT_TOKENS);
    delete presetTokens.badge.statusColors;

    const { actions, getState } = createTestHarness();
    actions.applyPreset({ id: 'no-status', name: 'No Status', tokens: presetTokens });

    expect(getState().tokens.badge.statusColors).toEqual(
      storeModule.DEFAULT_TOKENS.badge.statusColors
    );
  });

  it('ignores an unknown path instead of throwing', () => {
    const { actions, getState } = createTestHarness();
    const before = getState().tokens;

    expect(() => actions.setToken('button.nonexistent.leaf', 1)).not.toThrow();
    expect(getState().tokens).toEqual(before);
  });

  it('coalesces consecutive edits of one control into a single undo step', () => {
    const { actions, getState } = createTestHarness();

    actions.setToken('button.radius', 4);
    actions.setToken('button.radius', 5);
    actions.setToken('button.radius', 6);

    expect(getState().ui.history.entries).toHaveLength(1);
    expect(getState().tokens.button.radius).toBe(6);
  });
});

describe('live editor', () => {
  it('preserves untouched branches and rejects invalid or inherited paths', () => {
    const { actions, getState } = createTestHarness();
    const before = getState().tokens;
    actions.setToken('button.radius', 17);
    const edited = getState().tokens;
    expect(edited.theme).toBe(before.theme);
    expect(edited.button.radius).toBe(17);
    expect(before.button.radius).not.toBe(17);
    actions.setToken('button.radius', 17);
    actions.setToken('button.__proto__.radius', 4);
    actions.setToken('button.radius', Infinity);
    actions.setToken('button.radius', 'bad');
    expect(getState().tokens).toBe(edited);
    expect(getState().ui.version).toBe(1);
  });

  it('buffers writes before serialization and can undo the very first drag', () => {
    vi.useFakeTimers();
    try {
      const store = storeModule.useVibeStore;
      const actions = storeModule.createActions(store.setState, store.getState);
      const start = store.getState().tokens;
      for (let i = 0; i < 101; i++) actions.setToken('button.radius', i % 32);
      expect(localStorageMock.setItem).not.toHaveBeenCalled();
      vi.advanceTimersByTime(250);
      expect(localStorageMock.setItem).toHaveBeenCalledTimes(1);
      const [key, data] = localStorageMock.setItem.mock.calls[0];
      expect(key).toBe('vibeui-store');
      expect(JSON.parse(data).state.tokens.button.radius).toBe(4);
      actions.undo();
      expect(store.getState().tokens).toEqual(start);
      actions.redo();
      expect(store.getState().tokens.button.radius).toBe(4);
      vi.runAllTimers();
    } finally {
      vi.useRealTimers();
    }
  });
});
