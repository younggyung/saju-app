/** 레이더(육각형) 그래프 좌표 계산. 첫 축은 12시 방향, 시계 방향으로 돈다 */

export type Point = { x: number; y: number };

/** i번째 축 방향의 단위 각도 (라디안) */
export function axisAngle(i: number, count: number): number {
  return -Math.PI / 2 + (2 * Math.PI * i) / count;
}

/** 중심에서 i번째 축으로 ratio(0~1)만큼 간 점 */
export function pointOnAxis(i: number, count: number, ratio: number, center: Point, radius: number): Point {
  const a = axisAngle(i, count);
  return { x: center.x + Math.cos(a) * radius * ratio, y: center.y + Math.sin(a) * radius * ratio };
}

/** 값(0~100) 배열 → SVG polygon points 문자열 */
export function polygonPoints(values: readonly number[], center: Point, radius: number): string {
  return values
    .map((v, i) => {
      const p = pointOnAxis(i, values.length, clamp(v, 0, 100) / 100, center, radius);
      return `${round(p.x)},${round(p.y)}`;
    })
    .join(' ');
}

/** 같은 비율의 정다각형 (배경 눈금) */
export function ringPoints(count: number, ratio: number, center: Point, radius: number): string {
  return polygonPoints(Array.from({ length: count }, () => ratio * 100), center, radius);
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number) => Math.round(v * 100) / 100;
