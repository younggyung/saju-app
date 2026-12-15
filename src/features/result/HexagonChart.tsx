import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { color, themeColor, typography, type ThemeId } from '@/design';
import type { ThemeResult } from '@/engine';

import { pointOnAxis, polygonPoints, ringPoints } from './geometry';

type Props = {
  /** main 6축. 순서대로 12시부터 시계 방향 */
  results: readonly ThemeResult[];
  size: number;
};

const RINGS = [0.25, 0.5, 0.75, 1];

/**
 * 테마 6축 육각형. 값은 엔진의 display(바닥값 20 적용)를 쓴다 → 낮은 축도 찌그러지지 않는다.
 * 배경(눈금·라벨)과 데이터 층을 다른 Svg로 나눠, 데이터 층만 가운데서 펼쳐지는 애니메이션을 준다.
 */
export function HexagonChart({ results, size }: Props) {
  const center = { x: size / 2, y: size / 2 };
  // 라벨(가운데 정렬, 최대 약 76px 폭)이 좌우로 넘치지 않는 반지름: 1.3r·cos30° + 38 ≤ size/2
  const radius = size * 0.32;
  const n = results.length;
  const values = results.map((r) => r.display);

  const reduceMotion = useReducedMotion();
  const grow = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) return;
    grow.value = withDelay(150, withSpring(1, { damping: 12, stiffness: 90 }));
  }, [grow, reduceMotion]);

  const dataStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, grow.value * 3),
    transform: [{ scale: 0.2 + 0.8 * grow.value }],
  }));

  const label = results
    .map((r) => `${r.theme.name} ${r.grade.grade}등급`)
    .join(', ');

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`테마 육각형 그래프. ${label}`}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        {RINGS.map((r) => (
          <Polygon
            key={r}
            points={ringPoints(n, r, center, radius)}
            fill={r === 1 ? color.surface : 'none'}
            stroke={r === 1 ? color.ink.ink100 : color.border}
            strokeWidth={r === 1 ? 1.5 : 1}
          />
        ))}
        {results.map((_, i) => {
          const end = pointOnAxis(i, n, 1, center, radius);
          return <Line key={i} x1={center.x} y1={center.y} x2={end.x} y2={end.y} stroke={color.border} strokeWidth={1} />;
        })}
        {results.map((r, i) => {
          const p = pointOnAxis(i, n, 1.3, center, radius);
          return (
            <G key={r.theme.theme_id}>
              <SvgText
                x={p.x}
                y={p.y - 2}
                textAnchor="middle"
                fontSize={typography.caption.fontSize}
                fontWeight="700"
                fill={color.text}
              >
                {`${r.theme.emoji} ${r.theme.name}`}
              </SvgText>
              <SvgText
                x={p.x}
                y={p.y + 14}
                textAnchor="middle"
                fontSize={typography.label.fontSize}
                fontWeight="800"
                fill={color.textSecondary}
              >
                {r.grade.grade}
              </SvgText>
            </G>
          );
        })}
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, dataStyle]}>
        <Svg width={size} height={size}>
          <Polygon
            points={polygonPoints(values, center, radius)}
            fill={color.primary}
            fillOpacity={0.14}
            stroke={color.primary}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {results.map((r, i) => {
            const p = pointOnAxis(i, n, r.display / 100, center, radius);
            return (
              <Circle
                key={r.theme.theme_id}
                cx={p.x}
                cy={p.y}
                r={5.5}
                fill={themeColor[r.theme.theme_id as ThemeId] ?? color.primary}
                stroke={color.surface}
                strokeWidth={2}
              />
            );
          })}
        </Svg>
      </Animated.View>
    </View>
  );
}
