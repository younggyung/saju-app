import { Redirect, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Mascot, Text, color, radius, space, themeColor } from '@/design';
import { useI18n } from '@/i18n';
import { AdSlot } from '@/features/ads/AdSlot';
import { moodForLuck } from '@/features/daily/format';
import { useTodayFortune } from '@/features/daily/useTodayFortune';
import { useTrackView } from '@/features/analytics/useTrack';
import { useAnalysis } from '@/features/result/useAnalysis';

const AREAS = [
  { key: 'money', emoji: '💰', accent: themeColor.money },
  { key: 'love', emoji: '💘', accent: themeColor.love },
  { key: 'work', emoji: '💼', accent: themeColor.work },
] as const;

/** 오늘의 운세: 오늘 일진의 천간이 내 일간에게 어떤 십신인지로 고른 한 줄 운세 */
export default function Today() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const state = useAnalysis();
  const fortune = useTodayFortune(state.status === 'ready' ? state.analysis.chart : null);

  useTrackView('today_view', fortune !== null);

  if (state.status === 'loading') return <View style={styles.screen} />;
  if (state.status === 'empty' || !fortune) return <Redirect href="/" />;
  const { profile } = state.analysis;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.back}>
        <Button
          label={t.common.backToResult}
          variant="ghost"
          size="md"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/result'))}
        />
      </View>

      <View style={styles.hero}>
        <Text variant="caption" color="textSecondary">
          {t.common.date(fortune.date)} · {t.today.dayPillar(fortune.dayPillar)}
        </Text>
        <Mascot mood={moodForLuck(fortune.luck_score)} size={112} />
        <Text variant="heading" color="textSecondary">
          {t.today.owner(profile.nickname)}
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
            <Text variant="bodyStrong" style={locale === 'ko' ? styles.areaLabel : styles.areaLabelWide}>
              {a.emoji} {t.today[a.key]}
            </Text>
            <Text style={styles.flex}>{fortune[a.key]}</Text>
          </Card>
        ))}
      </View>

      <Card variant="muted" padding="lg" style={styles.gap}>
        <Text variant="bodyStrong">{t.today.why}</Text>
        <Text color="textSecondary">
          {t.today.whyStart(fortune.myStem, fortune.dayPillar.heavenlyStem, fortune.tenGod)}
          <Text variant="bodyStrong">{t.today.tenGod(fortune.tenGod)}</Text>
          {t.today.whyEnd}
        </Text>
      </Card>

      <AdSlot />

      <Text variant="caption" color="textMuted" align="center">
        {t.today.footer}
      </Text>
    </ScrollView>
  );
}

/** 오늘의 운 점수 막대. 숫자는 스크린리더용으로도 읽힌다 */
function LuckMeter({ score }: { score: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.meter} accessible accessibilityRole="progressbar" accessibilityLabel={`${t.today.luck} ${t.today.score(score)}`} aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
      <View style={styles.meterHead}>
        <Text variant="caption" color="textSecondary">
          {t.today.luck}
        </Text>
        <Text variant="bodyStrong">{t.today.score(score)}</Text>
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
  areaLabelWide: { width: 84 },
  flex: { flex: 1 },
  meter: { alignSelf: 'stretch', gap: space.xs, marginTop: space.sm },
  meterHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: color.ink.ink100, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: color.accent },
});
