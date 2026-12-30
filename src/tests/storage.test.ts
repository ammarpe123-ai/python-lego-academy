import { describe, expect, it } from 'vitest';
import { createMemoryStorage, detectStorage } from '../lib/storage';
import {
  emptyProgress,
  loadProgress,
  saveProgress,
  PROGRESS_KEY,
  resetAllProgress,
} from '../lib/progress';

describe('storage safety', () => {
  it('reports unavailable storage in a non-browser environment', () => {
    const result = detectStorage();
    expect(result.available).toBe(false);
    expect(result.storage).toBeNull();
    expect(result.reason).toBeTruthy();
  });

  it('memory storage behaves like localStorage for this app', () => {
    const storage = createMemoryStorage();
    const state = resetAllProgress('2026-01-01T00:00:00.000Z');
    expect(saveProgress(state, storage).ok).toBe(true);

    const loaded = loadProgress(storage, '2026-01-01T00:00:00.000Z');
    expect(loaded.recovered).toBe(false);
    expect(loaded.state.version).toBe(1);
    expect(loaded.state.lessons).toEqual({});
  });

  it('returns an empty state when no key exists', () => {
    const storage = createMemoryStorage();
    const loaded = loadProgress(storage, '2026-01-01T00:00:00.000Z');
    expect(loaded.state.lessons).toEqual({});
    expect(loaded.error).toBeUndefined();
  });

  it('recovers from an unsupported progress version', () => {
    const storage = createMemoryStorage();
    storage.setItem(PROGRESS_KEY, JSON.stringify({ version: 99, lessons: {} }));
    const loaded = loadProgress(storage, '2026-01-01T00:00:00.000Z');
    expect(loaded.recovered).toBe(true);
    expect(loaded.error).toContain('قالب قدیمی‌تری');
    expect(loaded.state.lessons).toEqual({});
  });

  it('serialises progress without leaking undefined values', () => {
    const storage = createMemoryStorage();
    const state = emptyProgress('2026-01-01T00:00:00.000Z');
    saveProgress(state, storage);
    const raw = storage.getItem(PROGRESS_KEY);
    expect(raw).toBeTruthy();
    expect(raw).not.toContain('undefined');
  });
});
