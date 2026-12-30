import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';

import { Text, UnfoldView, matchColor, space } from '@/design';
import { toDisplay, type ThemeResult } from '@/engine';
import { HexagonGrid, HexagonShape } from '@/features/result/HexagonGrid';
import { useI18n } from '@/i18n';

type Props = {
  /** 내 6축. 라벨과 축 순서도 여기서 온다 */
  main: readonly ThemeResult[];
  friendScores: readonly number[];
  names: { me: string; friend: string };
  size: number;
};

/** 내 육각형과 친구 육각형을 겹쳐 그린다. 아래 범례로 누구 것인지 알려준다 */
export function MatchChart({ main, friendScores, names, size }: Props) {
  const { t } = useI18n();
  const label = main.map((r, i) => t.match.axis(r.theme.name, r.percentile, friendScores[i])).join(', ');

  return (
    <View style={styles.wrap}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t.match.chartLabel(names.me, names.friend, label)}
        style={{ width: size, height: size }}
      >
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <HexagonGrid
            size={size}
            axes={main.map((r) => ({ key: r.theme.theme_id, label: `${r.theme.emoji} ${r.theme.name}` }))}
          />
        </Svg>
        <UnfoldView style={StyleSheet.absoluteFill}>
          <Svg width={size} height={size}>
            <HexagonShape
              size={size}
              values={friendScores.map(toDisplay)}
              stroke={matchColor.friend}
              dot={() => matchColor.friend}
              dotSize={4.5}
            />
            <HexagonShape
              size={size}
              values={main.map((r) => r.display)}
              stroke={matchColor.me}
              dot={() => matchColor.me}
              dotSize={4.5}
            />
          </Svg>
        </UnfoldView>
      </View>
      <View style={styles.legend}>
        <Legend color={matchColor.me} label={t.match.me(names.me)} />
        <Legend color={matchColor.friend} label={names.friend} />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.item}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text variant="bodyStrong">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.sm },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.lg },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
