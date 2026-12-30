/**
 * 친구와 비교하기: 두 사람의 6축 점수(백분위) → 닮은 정도, 조합 특성 2개, 시너지 2개.
 * 문구는 여기 없다. 어떤 축의 어떤 문구를 쓸지만 고른다.
 */

/** content.json의 비교 문구 (엑셀 match 시트). gap 문구에는 {high}·{low} 자리가 있다 */
export interface MatchContent {
  theme_id: string;
  trait_high: string;
  trait_low: string;
  trait_gap: string;
  synergy_high: string;
  synergy_low: string;
  synergy_gap: string;
}

/** high: 둘 다 높음 / low: 둘 다 낮음 / gap: 차이가 큼 */
export type MatchKind = 'high' | 'low' | 'gap';

export interface MatchPick {
  theme_id: string;
  kind: MatchKind;
  /** 점수가 더 높은 쪽 (gap 문구의 {high}) */
  higher: 'me' | 'friend';
}

export interface MatchResult {
  /** 0~100. 100이면 여섯 축이 모두 같다 */
  similarity: number;
  traits: MatchPick[];
  synergies: MatchPick[];
}

/** 이만큼 벌어지면 "다르다"고 본다. 등급이 한두 단계 차이 나는 정도 */
export const GAP = 30;

export function matchScores(ids: readonly string[], me: readonly number[], friend: readonly number[]): MatchResult {
  const axes = ids.map((theme_id, i) => {
    const gap = Math.abs(me[i] - friend[i]);
    const avg = (me[i] + friend[i]) / 2;
    const kind: MatchKind = gap >= GAP ? 'gap' : avg >= 50 ? 'high' : 'low';
    const higher = me[i] >= friend[i] ? ('me' as const) : ('friend' as const);
    // 특징이 뚜렷한 정도: 다르면 벌어진 만큼, 비슷하면 평균에서 치우친 만큼
    return { pick: { theme_id, kind, higher }, gap, avg, strength: kind === 'gap' ? gap : Math.abs(avg - 50) * 2 };
  });

  // 시너지: 서로 채워 주는 축(가장 다른 축) 하나 + 함께 가진 축(비슷하면서 가장 높은 축) 하나
  const different = axes.filter((a) => a.pick.kind === 'gap').sort((a, b) => b.gap - a.gap);
  const shared = axes.filter((a) => a.pick.kind !== 'gap').sort((a, b) => b.avg - a.avg);
  const synergies = [...different.slice(0, 1), ...shared, ...different.slice(1)].slice(0, 2);

  // 특성: 시너지에 쓰지 않은 축 중 뚜렷한 순서. 같은 축 얘기가 두 번 나오지 않는다
  const traits = axes
    .filter((a) => !synergies.includes(a))
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 2);

  const meanGap = axes.reduce((sum, a) => sum + a.gap, 0) / axes.length;
  return {
    similarity: Math.round(100 - meanGap),
    traits: traits.map((a) => a.pick),
    synergies: synergies.map((a) => a.pick),
  };
}

/** 고른 문구에 이름을 채운다 */
export function matchText(
  pick: MatchPick,
  section: 'trait' | 'synergy',
  content: readonly MatchContent[],
  names: { me: string; friend: string },
): string {
  const row = content.find((c) => c.theme_id === pick.theme_id);
  if (!row) throw new Error(`비교 문구 없음: ${pick.theme_id}`);
  const high = names[pick.higher];
  const low = names[pick.higher === 'me' ? 'friend' : 'me'];
  // 함수로 바꿔야 닉네임에 든 $& 같은 글자가 치환 기호로 해석되지 않는다
  return row[`${section}_${pick.kind}`].replace(/\{(high|low)\}/g, (_, who) => (who === 'high' ? high : low));
}
