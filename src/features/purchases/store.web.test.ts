import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { purchaseStore } from './store.web';

describe('웹 데모 결제', () => {
  let saved: Record<string, string> = {};
  beforeEach(() => {
    saved = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => saved[k] ?? null,
      setItem: (k: string, v: string) => (saved[k] = v),
      removeItem: (k: string) => delete saved[k],
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('구매 → 유지 → 되돌리기를 화면에 알린다', async () => {
    const seen: boolean[] = [];
    const stop = purchaseStore.watch((x) => seen.push(x));
    expect(await purchaseStore.purchase()).toBe('purchased');
    stop();
    purchaseStore.watch((x) => seen.push(x));
    purchaseStore.undoDemo?.();
    expect(seen).toEqual([false, true, true, false]);
    expect(await purchaseStore.restore()).toBe('nothing');
  });

  it('저장소가 막혀도 구매 흐름은 이어진다', async () => {
    vi.stubGlobal('localStorage', undefined);
    const seen: boolean[] = [];
    purchaseStore.watch((x) => seen.push(x));
    expect(await purchaseStore.purchase()).toBe('purchased');
    expect(seen).toEqual([false, true]);
  });
});
