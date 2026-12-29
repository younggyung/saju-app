import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';

import type { ShareOutcome } from './shareResult';

export type { ShareOutcome };

/** 웹에선 지금 보고 있는 데모 주소를 그대로 공유한다 */
export function appUrl(): string | undefined {
  return typeof window === 'undefined' ? undefined : window.location.origin;
}

/**
 * 웹: view-shot이 동작하지 않으므로 이미지 대신 문구 + 링크를 공유한다.
 * 1) Web Share API (모바일 브라우저) → 2) 클립보드 복사 → 3) 둘 다 안 되면 unavailable
 */
export async function shareResult(_target: RefObject<ComponentRef<typeof View> | null>, text: string, _dialogTitle: string): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (e) {
      // 사용자가 공유 창을 닫은 경우. 그 외 오류는 클립보드로 넘어간다
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'unavailable';
  }
}
