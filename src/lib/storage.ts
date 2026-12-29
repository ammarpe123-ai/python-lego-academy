export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StorageDetection {
  storage: StorageLike | null;
  available: boolean;
  reason?: string;
}

/**
 * localStorage can throw even on property access (privacy modes, disabled
 * storage, sandboxed iframes). Probe with a real write so the app can fall
 * back to in-memory progress instead of crashing.
 */
export function detectStorage(): StorageDetection {
  if (typeof window === 'undefined') {
    return { storage: null, available: false, reason: 'No browser window is available.' };
  }

  try {
    const storage = window.localStorage;
    const probe = '__python_bricks_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return { storage, available: true };
  } catch (error) {
    return {
      storage: null,
      available: false,
      reason:
        error instanceof Error
          ? `Browser storage is unavailable: ${error.message}`
          : 'Browser storage is unavailable.',
    };
  }
}

export function createMemoryStorage(): StorageLike {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
}
