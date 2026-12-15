import { describe, expect, it } from 'vitest';

import { rankLabel } from './format';

describe('rankLabel', () => {
  it('상위 절반만 "상위 N%"', () => {
    expect(rankLabel(97)).toBe('상위 3%');
    expect(rankLabel(50)).toBe('상위 50%');
  });
  it('100이어도 "상위 0%"가 아니라 1%', () => {
    expect(rankLabel(100)).toBe('상위 1%');
  });
  it('하위 절반은 숫자를 숨긴다', () => {
    expect(rankLabel(49)).toBeNull();
    expect(rankLabel(0)).toBeNull();
  });
});
