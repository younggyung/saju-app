/**
 * 테마 점수의 "근거": 요소 값 × 테마 가중치 중 영향이 큰 것부터.
 * 엔진이 점수를 매긴 방식(가중합)을 그대로 거꾸로 풀어 보여주므로, 화면 설명과 실제 계산이 어긋나지 않는다.
 */
import type { FactorKey, Factors } from '@/engine';

type Kind = 'count' | 'flag' | 'strength';

/** 입문자용 요소 이름. 엑셀 factors 시트의 description은 개발 메모라 화면에 쓰지 않는다 */
const FACTOR_INFO: Record<FactorKey, { label: string; kind: Kind }> = {
  day_master_strength: { label: '일간', kind: 'strength' },
  bigyeop: { label: '비견·겁재', kind: 'count' },
  siksin: { label: '식신', kind: 'count' },
  sanggwan: { label: '상관', kind: 'count' },
  pyeonjae: { label: '편재', kind: 'count' },
  jeongjae: { label: '정재', kind: 'count' },
  pyeongwan: { label: '편관', kind: 'count' },
  jeonggwan: { label: '정관', kind: 'count' },
  pyeonin: { label: '편인', kind: 'count' },
  jeongin: { label: '정인', kind: 'count' },
  chung: { label: '지지 충', kind: 'count' },
  hap: { label: '지지 합', kind: 'count' },
  cheoneul: { label: '천을귀인', kind: 'flag' },
  dohwa: { label: '도화살', kind: 'flag' },
  hongyeom: { label: '홍염살', kind: 'flag' },
  yeokma_sal: { label: '역마살', kind: 'flag' },
  jisal: { label: '지살', kind: 'flag' },
  spouse_star: { label: '배우자성', kind: 'count' },
  siksang_saengjae: { label: '식상생재 구조', kind: 'flag' },
  gwanin_saengsaeng: { label: '관인상생 구조', kind: 'flag' },
  water_excess: { label: '물(水) 기운 과다', kind: 'flag' },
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

export function describeFactor(key: FactorKey, value: number): string {
  const { label, kind } = FACTOR_INFO[key];
  if (kind === 'count') return `${label} ${value}개`;
  if (kind === 'flag') return label;
  return value > 0 ? '일간이 강한 편 (신강)' : '일간이 약한 편 (신약)';
}

export function themeReasons(factors: Factors, weights: Record<string, number>, limit = 4): Reason[] {
  return Object.entries(weights)
    .filter((entry): entry is [FactorKey, number] => entry[0] in FACTOR_INFO)
    .map(([key, weight]) => ({ key, value: factors[key] ?? 0, impact: (factors[key] ?? 0) * weight }))
    .filter((r) => r.impact !== 0)
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact) || a.key.localeCompare(b.key))
    .slice(0, limit)
    .map(({ key, value, impact }) => ({
      key,
      text: describeFactor(key, value),
      direction: impact > 0 ? ('up' as const) : ('down' as const),
      impact,
    }));
}
