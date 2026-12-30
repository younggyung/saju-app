import { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { color, typography } from '@/design';

import { pointOnAxis, polygonPoints, ringPoints, type Point } from './geometry';

/** 바깥부터 그린다. 바탕이 칠해진 바깥 고리가 나중에 오면 안쪽 눈금을 덮는다 */
const RINGS = [1, 0.75, 0.5, 0.25];

/** 라벨(가운데 정렬, 최대 약 76px 폭)이 좌우로 넘치지 않는 크기: 1.3r·cos30° + 38 ≤ size/2 */
export const chartFrame = (size: number): { center: Point; radius: number } => ({
  center: { x: size / 2, y: size / 2 },
  radius: size * 0.32,
});

type GridProps = { size: number; axes: readonly { key: string; label: string; sub?: string }[] };

/** 육각형 배경: 눈금, 축, 라벨. <Svg> 안에 넣는다 */
export function HexagonGrid({ size, axes }: GridProps) {
  const { center, radius } = chartFrame(size);
  const n = axes.length;
  return (
    <>
      {RINGS.map((r) => (
        <Polygon
          key={r}
          points={ringPoints(n, r, center, radius)}
          fill={r === 1 ? color.surface : 'none'}
          stroke={r === 1 ? color.ink.ink100 : color.border}
          strokeWidth={r === 1 ? 1.5 : 1}
        />
      ))}
      {axes.map(({ key }, i) => {
        const end = pointOnAxis(i, n, 1, center, radius);
        return <Line key={key} x1={center.x} y1={center.y} x2={end.x} y2={end.y} stroke={color.border} strokeWidth={1} />;
      })}
      {axes.map(({ key, label, sub }, i) => {
        const p = pointOnAxis(i, n, 1.3, center, radius);
        return (
          <G key={key}>
            <SvgText
              x={p.x}
              y={sub ? p.y - 2 : p.y + 5}
              textAnchor="middle"
              fontSize={typography.caption.fontSize}
              fontWeight="700"
              fill={color.text}
            >
              {label}
            </SvgText>
            {sub ? (
              <SvgText
                x={p.x}
                y={p.y + 14}
                textAnchor="middle"
                fontSize={typography.label.fontSize}
                fontWeight="800"
                fill={color.textSecondary}
              >
                {sub}
              </SvgText>
            ) : null}
          </G>
        );
      })}
    </>
  );
}

type ShapeProps = {
  size: number;
  /** 0~100 그래프 값 (바닥값 적용된 것) */
  values: readonly number[];
  stroke: string;
  /** 꼭짓점 색. 축마다 다르게 줄 수 있다 */
  dot: (i: number) => string;
  dotSize?: number;
};

/** 점수 도형 하나. 여러 개를 겹쳐 그릴 수 있다 */
export function HexagonShape({ size, values, stroke, dot, dotSize = 5.5 }: ShapeProps) {
  const { center, radius } = chartFrame(size);
  return (
    <>
      <Polygon
        points={polygonPoints(values, center, radius)}
        fill={stroke}
        fillOpacity={0.14}
        stroke={stroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {values.map((v, i) => {
        const p = pointOnAxis(i, values.length, v / 100, center, radius);
        return <Circle key={i} cx={p.x} cy={p.y} r={dotSize} fill={dot(i)} stroke={color.surface} strokeWidth={2} />;
      })}
    </>
  );
}
