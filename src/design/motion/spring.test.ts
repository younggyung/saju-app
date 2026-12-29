import { describe, expect, it } from 'vitest';

import { springAt, springSettleTime } from './spring';
import { MOTION } from './types';

describe('spring (웹 CSS 키프레임용)', () => {
  const s = MOTION.unfold;

  it('0에서 출발해 1에 멈춘다', () => {
    expect(springAt(s, 0)).toBeCloseTo(0);
    expect(Math.abs(springAt(s, springSettleTime(s)) - 1)).toBeLessThan(0.01);
  });

  it('운동 방정식 m·x″ + c·x′ + k·(x-1) = 0 을 만족한다', () => {
    const h = 1e-4;
    for (const t of [0.1, 0.4, 1]) {
      const [a, b, c] = [springAt(s, t - h), springAt(s, t), springAt(s, t + h)];
      const residual = s.mass * ((a - 2 * b + c) / (h * h)) + s.damping * ((c - a) / (2 * h)) + s.stiffness * (b - 1);
      expect(Math.abs(residual)).toBeLessThan(0.01);
    }
  });
});
