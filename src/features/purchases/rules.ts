/**
 * 결제 판단 규칙. SDK를 부르지 않는 순수 함수라 테스트한다 (실제 호출은 store.ts).
 */
import type { PurchaseOutcome } from './types';

/** RevenueCat 대시보드의 entitlement 식별자. 바꾸면 양쪽을 함께 바꾼다 */
export const AD_FREE = 'ad_free';

type CustomerInfoLike = { entitlements: { active: Record<string, unknown> } };

export const isAdFree = (info: CustomerInfoLike): boolean => AD_FREE in info.entitlements.active;

type KeyInput = { isDev: boolean; isExpoGo: boolean; testKey?: string; storeKey?: string };

/**
 * API 키 고르기. 없으면 null이고, 그때는 결제 기능 전체를 끈다.
 * - Test Store 키는 개발 빌드에서만 쓴다: 배포 빌드에 들어가면 누구나 가짜 결제로 살 수 있다
 * - Expo Go는 스토어 키를 넣으면 오류가 나서 Test Store 키만 쓴다
 */
export function pickApiKey({ isDev, isExpoGo, testKey, storeKey }: KeyInput): string | null {
  if (isDev && testKey) return testKey;
  if (isExpoGo) return null;
  return storeKey || null;
}

/** RevenueCat 오류 코드(문자열 숫자) → 화면에 보여줄 결과 */
export function outcomeFromError(error: unknown): PurchaseOutcome {
  const { code, userCancelled } = (error ?? {}) as { code?: unknown; userCancelled?: unknown };
  if (userCancelled === true || code === '1') return 'cancelled';
  if (code === '20') return 'pending';
  if (code === '6') return 'alreadyOwned';
  return 'failed';
}
