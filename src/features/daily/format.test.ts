import { describe, expect, it } from 'vitest';

import { content } from '@/content';

import { TEN_GOD_HINT, dateKey, dateLabel, moodForLuck } from './format';

describe('오늘의 운세 표시', () => {
  it('날짜 라벨과 키', () => {
    const d = new Date(2026, 11, 15, 23, 59);
    expect(dateLabel(d)).toBe('12월 15일 화요일');
    expect(dateKey(d)).toBe('2026-12-15');
    expect(dateKey(new Date(2027, 0, 3))).toBe('2027-01-03');
  });

  it('운 점수가 높을수록 밝은 표정', () => {
    expect(moodForLuck(90)).toBe('happy');
    expect(moodForLuck(70)).toBe('default');
    expect(moodForLuck(55)).toBe('surprised');
    expect(moodForLuck(50)).toBe('sleepy');
  });

  it('콘텐츠의 모든 십신에 풀이가 있다', () => {
    for (const d of content.daily) expect(TEN_GOD_HINT[d.ten_god]).toBeTruthy();
  });
});
