import { Redirect, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { calibration, content } from '@/content';
import { Badge, Button, Card, Mascot, Text, color, space, themeColor, type Grade, type ThemeId } from '@/design';
import { analyze, type ThemeResult } from '@/engine';
import { useProfile } from '@/features/profile/ProfileContext';
import { HexagonChart } from '@/features/result/HexagonChart';
import { rankLabel } from '@/features/result/format';

const MAX_WIDTH = 480;
const PAD = space.xl;
const CARD_PAD = space.lg; // 그래프 카드의 padding="lg"와 같아야 그래프 폭이 맞는다

export default function Result() {
  const router = useRouter();
  const { profile } = useProfile();
  const { width } = useWindowDimensions();
  const result = useMemo(() => (profile ? analyze(profile.birth, content, calibration) : null), [profile]);

  // 새로고침 등으로 입력 정보가 없으면 온보딩으로
  if (!profile || !result) return <Redirect href="/" />;

  const chartSize = Math.min(width, MAX_WIDTH) - PAD * 2 - CARD_PAD * 2;
  const main = [...result.main].sort((a, b) => a.theme.order - b.theme.order);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Mascot mood="happy" size={96} />
        <Text color="textSecondary">{profile.nickname}님은</Text>
        <Text variant="title" align="center">
          {result.title.label}
        </Text>
        <View style={styles.chips}>
          {result.title.top.map((r) => (
            <Badge key={r.theme.theme_id} label={`${r.theme.emoji} ${r.theme.name} ${r.grade.grade}`} />
          ))}
        </View>
      </View>

      <Card padding="lg" style={styles.chartCard}>
        <HexagonChart results={main} size={chartSize} />
        {!result.hourKnown ? <Badge label="⏰ 시간 입력 시 더 정확해요" tone="accent" /> : null}
      </Card>

      <View style={styles.section}>
        <Text variant="heading">테마별 풀이</Text>
        {main.map((r) => (
          <ThemeRow key={r.theme.theme_id} result={r} />
        ))}
      </View>

      {result.bonus.length > 0 ? (
        <View style={styles.section}>
          <Text variant="heading">보너스 카드</Text>
          {result.bonus.map((r) => (
            <BonusCard key={r.theme.theme_id} result={r} />
          ))}
        </View>
      ) : null}

      <Button label="다시 입력하기" variant="secondary" onPress={() => router.dismissTo('/')} fullWidth />
    </ScrollView>
  );
}

function ThemeRow({ result: r }: { result: ThemeResult }) {
  const rank = rankLabel(r.percentile);
  return (
    <Card variant="outlined" padding="lg" style={styles.row}>
      <View style={[styles.dot, { backgroundColor: themeColor[r.theme.theme_id as ThemeId] }]} />
      <View style={styles.rowBody}>
        <View style={styles.rowHead}>
          <Text variant="bodyStrong">
            {r.theme.emoji} {r.theme.name}
          </Text>
          <Badge grade={r.grade.grade as Grade} label={r.grade.grade} />
          {rank ? (
            <Text variant="caption" color="textSecondary">
              {rank}
            </Text>
          ) : null}
        </View>
        <Text variant="caption" color="textSecondary">
          {r.grade.title} · {r.grade.oneliner}
        </Text>
      </View>
    </Card>
  );
}

function BonusCard({ result: r }: { result: ThemeResult }) {
  return (
    <Card variant="muted" padding="lg" style={styles.bonus}>
      <View style={styles.rowHead}>
        <Text variant="heading">
          {r.theme.emoji} {r.theme.name}
        </Text>
        <Badge grade={r.grade.grade as Grade} label={r.grade.grade} />
      </View>
      <Text variant="bodyStrong">{r.grade.title}</Text>
      <Text color="textSecondary">{r.grade.description}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: PAD, paddingTop: space.xxxl, gap: space.xxl, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  hero: { alignItems: 'center', gap: space.xs },
  chips: { flexDirection: 'row', gap: space.xs, marginTop: space.xs },
  chartCard: { alignItems: 'center', gap: space.md },
  section: { gap: space.md },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 7 },
  rowBody: { flex: 1, gap: space.xxs },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  bonus: { gap: space.xs },
});
