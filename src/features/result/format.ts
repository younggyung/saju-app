import type { Messages } from '@/i18n';

/**
 * 백분위 → 사용자에게 보여줄 순위 문구.
 * 상위 절반만 "상위 N%"로 자랑하고, 하위 절반은 숫자를 숨긴다 (등급 배지와 한 줄 풀이로만 전달).
 * "상위 72%" 같은 표현은 낮은 점수인데도 좋아 보이는 착시를 준다.
 */
export function rankLabel(percentile: number, t: Messages): string | null {
  if (percentile < 50) return null;
  return t.common.topPercent(Math.max(1, 100 - percentile));
}
