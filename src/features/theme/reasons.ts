/**
 * 테마 점수의 "근거": 요소 값 × 테마 가중치 중 영향이 큰 것부터.
 * 엔진이 점수를 매긴 방식(가중합)을 그대로 거꾸로 풀어 보여주므로, 화면 설명과 실제 계산이 어긋나지 않는다.
 */
import type { FactorKey, Factors } from '@/engine';
import type { Messages } from '@/i18n';

type Kind = 'count' | 'flag' | 'strength';

/** 요소 값을 읽는 방식: 개수 / 있음·없음 / 강약. 이름은 언어 파일(t.factors)에 있다 */
const FACTOR_KIND: Record<FactorKey, Kind> = {
  day_master_strength: 'strength',
  bigyeop: 'count',
  siksin: 'count',
  sanggwan: 'count',
  pyeonjae: 'count',
  jeongjae: 'count',
  pyeongwan: 'count',
  jeonggwan: 'count',
  pyeonin: 'count',
  jeongin: 'count',
  chung: 'count',
  hap: 'count',
  cheoneul: 'flag',
  dohwa: 'flag',
  hongyeom: 'flag',
  yeokma_sal: 'flag',
  jisal: 'flag',
  spouse_star: 'count',
  siksang_saengjae: 'flag',
  gwanin_saengsaeng: 'flag',
  water_excess: 'flag',
};

export type Reason = {
  key: FactorKey;
  /** 예: "정재 2개", "천을귀인", "일간이 강한 편 (신강)" */
  text: string;
  /** 이 테마 점수를 올렸는지(up) 깎았는지(down) */
  direction: 'up' | 'down';
  /** 값 × 가중치. 정렬용 */
  impact: number;
};

export function describeFactor(key: FactorKey, value: number, t: Messages): string {
  const kind = FACTOR_KIND[key];
  if (kind === 'count') return t.factor.count(t.factors[key], value);
  if (kind === 'flag') return t.factors[key];
  return value > 0 ? t.factor.strong : t.factor.weak;
}

export function themeReasons(factors: Factors, weights: Record<string, number>, t: Messages, limit = 4): Reason[] {
  return Object.entries(weights)
    .filter((entry): entry is [FactorKey, number] => entry[0] in FACTOR_KIND)
    .map(([key, weight]) => ({ key, value: factors[key] ?? 0, impact: (factors[key] ?? 0) * weight }))
    .filter((r) => r.impact !== 0)
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact) || a.key.localeCompare(b.key))
    .slice(0, limit)
    .map(({ key, value, impact }) => ({
      key,
      text: describeFactor(key, value, t),
      direction: impact > 0 ? ('up' as const) : ('down' as const),
      impact,
    }));
}
