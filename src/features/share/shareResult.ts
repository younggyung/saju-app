import * as Sharing from 'expo-sharing';
import type { ComponentRef, RefObject } from 'react';
import { Share, type View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

/** 공유 결과. 화면은 이걸 보고 안내 문구를 고른다 */
export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'unavailable';

/** 공유 문구에 붙일 링크. 네이티브는 배포된 웹 데모 주소(환경변수)가 있을 때만 */
export function appUrl(): string | undefined {
  return process.env.EXPO_PUBLIC_DEMO_URL || undefined;
}

/**
 * 네이티브: 결과 카드를 PNG로 캡처해 OS 공유 시트로 보낸다.
 * 공유 시트를 못 쓰는 환경이면 텍스트 공유로 대체. 웹 구현은 shareResult.web.ts
 */
export async function shareResult(target: RefObject<ComponentRef<typeof View> | null>, text: string, dialogTitle: string): Promise<ShareOutcome> {
  if (target.current && (await Sharing.isAvailableAsync())) {
    const uri = await captureRef(target, { format: 'png', quality: 1, result: 'tmpfile' });
    await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle });
    return 'shared';
  }
  const r = await Share.share({ message: text });
  return r.action === Share.dismissedAction ? 'cancelled' : 'shared';
}
