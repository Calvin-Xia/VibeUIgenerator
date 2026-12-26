import { VibeTokens } from '@/lib/types/tokens';

export interface HistoryEntry {
  tokens: VibeTokens;
  timestamp: number;
  description: string;
  /** Identifies rapid, repeated edits (e.g. dragging one slider) that should merge. */
  coalesceKey?: string;
}

export interface HistoryState {
  entries: HistoryEntry[];
  currentIndex: number;
  maxSize: number;
}

/** Repeated edits to the same control inside this window collapse into one entry. */
export const HISTORY_COALESCE_WINDOW_MS = 600;

export interface PushEntryOptions {
  coalesceKey?: string;
  /** The store owns these immutable snapshots. External callers still get a deep copy. */
  immutable?: boolean;
  /** Injectable clock, used by tests. */
  now?: number;
}

export function createHistory(maxSize: number = 50): HistoryState {
  return {
    entries: [],
    currentIndex: -1,
    maxSize,
  };
}

export function pushEntry(
  state: HistoryState,
  tokens: VibeTokens,
  description: string,
  options: PushEntryOptions = {}
): HistoryState {
  const now = options.now ?? Date.now();
  const last = state.entries[state.currentIndex];
  const merge =
    options.coalesceKey !== undefined &&
    state.currentIndex === state.entries.length - 1 &&
    last?.coalesceKey === options.coalesceKey &&
    now - last.timestamp <= HISTORY_COALESCE_WINDOW_MS;
  const end = state.currentIndex + (merge ? 0 : 1);
  const entries = state.entries.slice(Math.max(0, end + 1 - state.maxSize), end);
  entries.push({
    tokens: options.immutable ? tokens : structuredClone(tokens),
    timestamp: now,
    description,
    coalesceKey: options.coalesceKey,
  });
  return { ...state, entries, currentIndex: entries.length - 1 };
}

export function undo(state: HistoryState): HistoryState {
  if (state.currentIndex <= 0) {
    return state;
  }

  return {
    ...state,
    currentIndex: state.currentIndex - 1,
  };
}

export function redo(state: HistoryState): HistoryState {
  if (state.currentIndex >= state.entries.length - 1) {
    return state;
  }

  return {
    ...state,
    currentIndex: state.currentIndex + 1,
  };
}

export function getCurrentTokens(state: HistoryState): VibeTokens | null {
  if (state.currentIndex < 0 || state.currentIndex >= state.entries.length) {
    return null;
  }

  return state.entries[state.currentIndex].tokens;
}

export function canUndo(state: HistoryState): boolean {
  return state.currentIndex > 0;
}

export function canRedo(state: HistoryState): boolean {
  return state.currentIndex < state.entries.length - 1;
}

export function getHistoryLength(state: HistoryState): number {
  return state.entries.length;
}

export function getCurrentIndex(state: HistoryState): number {
  return state.currentIndex;
}

export function clearHistory(maxSize?: number): HistoryState {
  return createHistory(maxSize);
}
