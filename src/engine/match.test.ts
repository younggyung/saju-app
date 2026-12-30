import { describe, expect, it } from 'vitest';

import { matchScores, matchText, type MatchContent } from './match';

const ids = ['a', 'b', 'c', 'd', 'e', 'f'];

describe('matchScores', () => {
  it('시너지는 가장 다른 축과 함께 높은 축, 특성은 나머지에서 뚜렷한 순서', () => {
    const r = matchScores(ids, [90, 95, 50, 10, 60, 55], [10, 85, 90, 5, 65, 50]);
    expect(r.synergies).toEqual([
      { theme_id: 'a', kind: 'gap', higher: 'me' },
      { theme_id: 'b', kind: 'high', higher: 'me' },
    ]);
    expect(r.traits).toEqual([
      { theme_id: 'd', kind: 'low', higher: 'me' },
      { theme_id: 'c', kind: 'gap', higher: 'friend' },
    ]);
  });

  it('닮은 정도: 같으면 100, 정반대면 0', () => {
    expect(matchScores(ids, [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6]).similarity).toBe(100);
    expect(matchScores(ids, Array(6).fill(0), Array(6).fill(100)).similarity).toBe(0);
  });

  it('어떤 점수여도 특성 2개, 시너지 2개가 서로 다른 축에서 나온다', () => {
    let seed = 7;
    const rand = () => (seed = (seed * 48271) % 2147483647) % 101;
    for (let i = 0; i < 2000; i++) {
      const r = matchScores(ids, ids.map(rand), ids.map(rand));
      expect(r.traits).toHaveLength(2);
      expect(r.synergies).toHaveLength(2);
      expect(new Set([...r.traits, ...r.synergies].map((p) => p.theme_id)).size).toBe(4);
    }
  });

  it('두 사람이 자리를 바꿔 봐도 같은 내용이 나온다', () => {
    const [x, y] = [[90, 95, 50, 10, 60, 55], [10, 85, 90, 5, 65, 50]];
    const content = ids.map((theme_id) => ({ theme_id, trait_gap: '{high}>{low}', trait_high: 'h', trait_low: 'l', synergy_gap: '{high}>{low}', synergy_high: 'H', synergy_low: 'L' })) as MatchContent[];
    const all = (me: number[], friend: number[], names: { me: string; friend: string }) => {
      const r = matchScores(ids, me, friend);
      return [...r.traits.map((p) => matchText(p, 'trait', content, names)), ...r.synergies.map((p) => matchText(p, 'synergy', content, names))];
    };
    expect(all(x, y, { me: 'X', friend: 'Y' })).toEqual(all(y, x, { me: 'Y', friend: 'X' }));
  });

  it('닉네임에 치환 기호가 들어 있어도 그대로 보인다', () => {
    const content = [{ theme_id: 'a', trait_gap: '{high}님, {low}님' }] as MatchContent[];
    expect(matchText({ theme_id: 'a', kind: 'gap', higher: 'friend' }, 'trait', content, { me: '$&', friend: '{low}' })).toBe('{low}님, $&님');
  });
});
