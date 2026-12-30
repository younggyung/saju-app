import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

import { UnfoldView, color, themeColor, type ThemeId } from '@/design';
import type { ThemeResult } from '@/engine';
import { useI18n } from '@/i18n';

import { HexagonGrid, HexagonShape } from './HexagonGrid';

type Props = {
  /** main 6축. 순서대로 12시부터 시계 방향 */
  results: readonly ThemeResult[];
  size: number;
};

/**
 * 테마 6축 육각형. 값은 엔진의 display(바닥값 20 적용)를 쓴다 → 낮은 축도 찌그러지지 않는다.
 * 배경(눈금·라벨)과 데이터 층을 다른 Svg로 나눠, 데이터 층만 가운데서 펼쳐지는 애니메이션을 준다.
 */
export function HexagonChart({ results, size }: Props) {
  const { t } = useI18n();
  const label = results.map((r) => `${r.theme.name} ${t.common.grade(r.grade.grade)}`).join(', ');

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t.result.chartLabel(label)}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <HexagonGrid
          size={size}
          axes={results.map((r) => ({
            key: r.theme.theme_id,
            label: `${r.theme.emoji} ${r.theme.name}`,
            sub: r.grade.grade,
          }))}
        />
      </Svg>

      <UnfoldView style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size}>
          <HexagonShape
            size={size}
            values={results.map((r) => r.display)}
            stroke={color.primary}
            dot={(i) => themeColor[results[i].theme.theme_id as ThemeId] ?? color.primary}
          />
        </Svg>
      </UnfoldView>
    </View>
  );
}
