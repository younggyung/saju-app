import { Redirect, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Mascot, Text, color, radius, space, themeColor } from '@/design';
import { dayPillarLabel, stemLabel } from '@/engine';
import { AdBanner } from '@/features/ads/AdBanner';
import { TEN_GOD_HINT, dateLabel, moodForLuck } from '@/features/daily/format';
import { useTodayFortune } from '@/features/daily/useTodayFortune';
import { useAnalysis } from '@/features/result/useAnalysis';

const AREAS = [
  { key: 'money', emoji: '💰', label: '돈', accent: themeColor.money },
  { key: 'love', emoji: '💘', label: '연애', accent: themeColor.love },
  { key: 'work', emoji: '💼', label: '일', accent: themeColor.work },
] as const;

/** 오늘의 운세: 오늘 일진의 천간이 내 일간에게 어떤 십신인지로 고른 한 줄 운세 */
export default function Today() {
  const router = useRouter();
  const state = useAnalysis();
  const fortune = useTodayFortune(state.status === 'ready' ? state.analysis.chart : null);

  if (state.status === 'loading') return <View style={styles.screen} />;
  if (state.status === 'empty' || !fortune) return <Redirect href="/" />;
  const { profile } = state.analysis;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.back}>
        <Button
          label="← 결과로"
          variant="ghost"
          size="md"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/result'))}
        />
      </View>

      <View style={styles.hero}>
        <Text variant="caption" color="textSecondary">
          {dateLabel(fortune.date)} · {dayPillarLabel(fortune.dayPillar)}
        </Text>
        <Mascot mood={moodForLuck(fortune.luck_score)} size={112} />
        <Text variant="heading" color="textSecondary">
          {profile.nickname}님의 오늘은
        </Text>
        <Text variant="display" align="center">
          {fortune.keyword}
        </Text>
        <LuckMeter score={fortune.luck_score} />
      </View>

      <Card padding="xl" style={styles.gap}>
        <Text variant="heading">{fortune.total}</Text>
      </Card>

      <View style={styles.gap}>
        {AREAS.map((a) => (
          <Card key={a.key} variant="outlined" padding="lg" style={[styles.area, { borderLeftWidth: 4, borderLeftColor: a.accent }]}>
            <Text variant="bodyStrong" style={styles.areaLabel}>
              {a.emoji} {a.label}
            </Text>
            <Text style={styles.flex}>{fortune[a.key]}</Text>
          </Card>
        ))}
      </View>

      <Card variant="muted" padding="lg" style={styles.gap}>
        <Text variant="bodyStrong">왜 이런 운세일까?</Text>
        <Text color="textSecondary">
          내 일간은 {stemLabel(fortune.myStem)}, 오늘은 {stemLabel(fortune.dayPillar.heavenlyStem)}의 날이에요. 오늘
          기운은 {TEN_GOD_HINT[fortune.tenGod]} <Text variant="bodyStrong">{fortune.tenGod}</Text>이에요.
        </Text>
      </Card>

      <AdBanner />

      <Text variant="caption" color="textMuted" align="center">
        운세는 매일 자정에 바뀌어요. 내일 또 만나요!
      </Text>
    </ScrollView>
  );
}

/** 오늘의 운 점수 막대. 숫자는 스크린리더용으로도 읽힌다 */
function LuckMeter({ score }: { score: number }) {
  return (
    <View style={styles.meter} accessible accessibilityRole="progressbar" accessibilityLabel={`오늘의 운 ${score}점`} aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
      <View style={styles.meterHead}>
        <Text variant="caption" color="textSecondary">
          오늘의 운
        </Text>
        <Text variant="bodyStrong">{score}점</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${score}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.xl, paddingTop: space.lg, gap: space.xl, width: '100%', maxWidth: 480, alignSelf: 'center' },
  back: { alignSelf: 'flex-start', marginLeft: -space.md },
  hero: { alignItems: 'center', gap: space.sm },
  gap: { gap: space.md },
  area: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  areaLabel: { width: 56 },
  flex: { flex: 1 },
  meter: { alignSelf: 'stretch', gap: space.xs, marginTop: space.sm },
  meterHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: color.ink.ink100, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: color.accent },
});
