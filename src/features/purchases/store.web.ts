import type { PurchaseStore } from './types';

/**
 * 웹 데모용 결제. 실제 결제도, 서버 통신도 없이 이 브라우저에만 "샀음"을 적어 둔다.
 * 네이티브와 같은 화면 흐름(구매 → 광고 사라짐 → 유지)을 링크만으로 볼 수 있게 하는 용도다.
 */
const KEY = 'saju-app:demo-ad-free';

let listener: ((adFree: boolean) => void) | null = null;

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function write(adFree: boolean) {
  try {
    if (adFree) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // 저장을 막은 브라우저: 이번 방문 동안만 유지된다
  }
  listener?.(adFree);
}

export const purchaseStore: PurchaseStore = {
  kind: 'demo',
  watch: (onChange) => {
    listener = onChange;
    onChange(read());
    return () => {
      listener = null;
    };
  },
  loadOffer: async () => ({ price: null }),
  purchase: async () => {
    write(true);
    return 'purchased';
  },
  restore: async () => (read() ? 'restored' : 'nothing'),
  undoDemo: () => write(false),
};
