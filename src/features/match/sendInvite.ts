import { Share } from 'react-native';

import type { ShareOutcome } from '@/features/share/shareResult';

const ORIGIN = process.env.EXPO_PUBLIC_DEMO_URL || null;

/** 비교 링크를 만들 웹 주소가 있는지. 네이티브는 환경변수가 있어야 한다 */
export const canInvite: boolean = ORIGIN !== null;

export async function sendInvite(code: string, text: (url: string) => string): Promise<ShareOutcome> {
  if (!ORIGIN) return 'unavailable';
  const r = await Share.share({ message: text(inviteUrl(ORIGIN, code)) });
  return r.action === Share.dismissedAction ? 'cancelled' : 'shared';
}

export const inviteUrl = (origin: string, code: string) => `${origin}/match?ref=match#${code}`;
