import { describe, expect, it } from 'vitest';

import type { Factors } from '@/engine';
import { messages } from '@/i18n';

import { describeFactor, themeReasons } from './reasons';

const zero = (): Factors =>
  ({
    day_master_strength: 0, bigyeop: 0, siksin: 0, sanggwan: 0, pyeonjae: 0, jeongjae: 0, pyeongwan: 0,
    jeonggwan: 0, pyeonin: 0, jeongin: 0, chung: 0, hap: 0, cheoneul: 0, dohwa: 0, hongyeom: 0,
    yeokma_sal: 0, jisal: 0, spouse_star: 0, siksang_saengjae: 0, gwanin_saengsaeng: 0, water_excess: 0,
  }) satisfies Factors;

describe('describeFactor', () => {
  it('개수 / 유무 / 강약', () => {
    expect(describeFactor('jeongjae', 2, messages.ko)).toBe('정재 2개');
    expect(describeFactor('cheoneul', 1, messages.ko)).toBe('천을귀인');
    expect(describeFactor('day_master_strength', 0.4, messages.ko)).toBe('일간이 강한 편 (신강)');
    expect(describeFactor('day_master_strength', -0.2, messages.ko)).toBe('일간이 약한 편 (신약)');
  });
});

describe('themeReasons', () => {
  // 돈복 가중치와 같은 모양
  const weights = { jeongjae: 2, pyeonjae: 2, siksang_saengjae: 3, bigyeop: -1 };

  it('영향(값×가중치)이 큰 순서, 방향 표시', () => {
    const f = { ...zero(), jeongjae: 1, pyeonjae: 2, siksang_saengjae: 1, bigyeop: 3 };
    const r = themeReasons(f, weights, messages.ko);
    expect(r.map((x) => [x.text, x.direction, x.impact])).toEqual([
      ['편재 2개', 'up', 4],
      ['비견·겁재 3개', 'down', -3],
      ['식상생재 구조', 'up', 3],
      ['정재 1개', 'up', 2],
    ]);
  });

  it('값이 0인 요소는 빼고, limit만큼만', () => {
    const f = { ...zero(), jeongjae: 1, pyeonjae: 1, bigyeop: 1 };
    expect(themeReasons(f, weights, messages.ko).map((x) => x.key)).toEqual(['jeongjae', 'pyeonjae', 'bigyeop']);
    expect(themeReasons(f, weights, messages.ko, 1)).toHaveLength(1);
  });

  it('음수 값 × 음수 가중치 = 올려준 기운 (신약이 도움 되는 테마)', () => {
    const r = themeReasons({ ...zero(), day_master_strength: -0.5 }, { day_master_strength: -2 }, messages.ko);
    expect(r[0]).toMatchObject({ text: '일간이 약한 편 (신약)', direction: 'up', impact: 1 });
  });

  it('두드러진 기운이 없으면 빈 배열', () => {
    expect(themeReasons(zero(), weights, messages.ko)).toEqual([]);
  });

  it('모르는 요소 키는 무시한다 (엑셀에 새 요소가 먼저 추가된 경우)', () => {
    expect(themeReasons({ ...zero(), jeongjae: 1 }, { jeongjae: 1, new_factor: 5 }, messages.ko)).toHaveLength(1);
  });
});
