import { describe, expect, it } from 'vitest';

import { dateKey, moodForLuck } from './format';

describe('오늘의 운세 표시', () => {
  it('날짜 키', () => {
    const d = new Date(2026, 11, 15, 23, 59);
    expect(dateKey(d)).toBe('2026-12-15');
    expect(dateKey(new Date(2027, 0, 3))).toBe('2027-01-03');
  });

  it('운 점수가 높을수록 밝은 표정', () => {
    expect(moodForLuck(90)).toBe('happy');
    expect(moodForLuck(70)).toBe('default');
    expect(moodForLuck(55)).toBe('surprised');
    expect(moodForLuck(50)).toBe('sleepy');
  });
});
