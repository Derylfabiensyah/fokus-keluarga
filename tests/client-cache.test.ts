import { describe, it, expect, afterEach } from 'vitest';
import {
  CACHE_KEYS,
  getCached,
  setCached,
  clearClientCache,
} from '@/lib/client-cache';

describe('client stale-while-revalidate cache', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    clearClientCache();
    if (originalWindow === undefined) {
      // @ts-expect-error restore node global without window
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  });

  it('returns null safely when window is undefined (SSR)', () => {
    // @ts-expect-error simulate server environment
    delete globalThis.window;
    setCached(CACHE_KEYS.STATUS, { points: 50 });
    expect(getCached(CACHE_KEYS.STATUS)).toBeNull();
  });

  it('stores, reads, and clears cached data when window is present', () => {
    globalThis.window = {} as Window & typeof globalThis;
    setCached(CACHE_KEYS.STATUS, { viewerRole: 'STUDENT', points: 60 });
    expect(getCached<{ points: number }>(CACHE_KEYS.STATUS)).toEqual({
      viewerRole: 'STUDENT',
      points: 60,
    });

    clearClientCache();
    expect(getCached(CACHE_KEYS.STATUS)).toBeNull();
  });
});
