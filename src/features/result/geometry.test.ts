import { describe, expect, it } from 'vitest';

import { pointOnAxis, polygonPoints, ringPoints } from './geometry';

const C = { x: 100, y: 100 };

const parse = (s: string) => s.split(' ').map((p) => p.split(',').map(Number));

describe('geometry', () => {
  it('첫 축은 12시 방향, 두 번째는 시계 방향(오른쪽 위)', () => {
    expect(pointOnAxis(0, 6, 1, C, 50)).toEqual({ x: 100, y: 50 });
    const p1 = pointOnAxis(1, 6, 1, C, 50);
    expect(p1.x).toBeGreaterThan(100);
    expect(p1.y).toBeLessThan(100);
  });

  it('값 100은 반지름 끝, 0은 중심', () => {
    const pts = parse(polygonPoints([100, 0, 100, 0, 100, 0], C, 50));
    expect(pts).toHaveLength(6);
    expect(pts[0]).toEqual([100, 50]);
    expect(pts[1]).toEqual([100, 100]);
    expect(pts[3]).toEqual([100, 100]);
    expect(pts[2][0]).toBeCloseTo(100 + 50 * Math.cos(Math.PI / 6), 1);
  });

  it('범위 밖 값은 0~100으로 자른다', () => {
    expect(polygonPoints([150, -10, 0, 0, 0, 0], C, 50).split(' ')[0]).toBe('100,50');
    expect(polygonPoints([150, -10, 0, 0, 0, 0], C, 50).split(' ')[1]).toBe('100,100');
  });

  it('눈금 링은 모든 꼭짓점이 같은 거리', () => {
    const pts = parse(ringPoints(6, 0.5, C, 80));
    for (const [x, y] of pts) expect(Math.hypot(x - 100, y - 100)).toBeCloseTo(40, 1);
  });
});
