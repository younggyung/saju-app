import { useEffect } from 'react';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Badge, Button, Card, Mascot, Text, color, space, themeColor, type Grade, type MascotMood, type ThemeId } from '@/design';
import { useI18n } from '@/i18n';
import { track } from '@/features/analytics/track';
import { rankLabel } from '@/features/result/format';
import { useAnalysis } from '@/features/result/useAnalysis';
import { themeReasons } from '@/features/theme/reasons';

const MOOD_BY_GRADE: Record<string, MascotMood> = { S: 'happy', A: 'happy', B: 'default', C: 'surprised', D: 'sleepy' };

/** 테마 상세: 내 등급 풀이 + 근거(어떤 기운이 올리고 깎았나) + 다른 등급 미리보기 */
export default function ThemeDetail() {
  const router = useRouter();
  const { t } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useAnalysis();
  const ready = state.status === 'ready';
  useEffect(() => {
    if (ready) track('theme_view', { theme: id });
  }, [ready, id]);

  if (state.status === 'loading') return <View style={styles.screen} />;
  if (state.status === 'empty') return <Redirect href="/" />;
  const analysis = state.analysis;
  const r = [...analysis.main, ...analysis.bonus].find((x) => x.theme.theme_id === id);
  if (!r) return <Redirect href="/result" />;

  const accent = themeColor[r.theme.theme_id as ThemeId] ?? color.primary;
  const rank = rankLabel(r.percentile, t);
  const reasons = themeReasons(analysis.factors, r.theme.weights, t);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.back}>
        {/* 링크로 바로 들어온 경우(웹)엔 돌아갈 화면이 없으니 결과로 교체 */}
        <Button
          label={t.common.backToResult}
          variant="ghost"
          size="md"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/result'))}
        />
      </View>

      <View style={styles.hero}>
        <Mascot mood={MOOD_BY_GRADE[r.grade.grade] ?? 'default'} size={104} />
        <Text variant="heading" color="textSecondary">
          {r.theme.emoji} {r.theme.name}
        </Text>
        <View style={styles.gradeRow}>
          <Badge grade={r.grade.grade as Grade} label={t.common.grade(r.grade.grade)} />
          {rank ? (
            <Text variant="caption" color="textSecondary">
              {rank}
            </Text>
          ) : null}
        </View>
        <Text variant="display" align="center">
          {r.grade.title}
        </Text>
      </View>

      <Card padding="xl" style={[styles.gap, { borderTopWidth: 4, borderTopColor: accent }]}>
        <Text variant="heading">{r.grade.oneliner}</Text>
        <Text color="textSecondary">{r.grade.description}</Text>
      </Card>

      <View style={styles.section}>
        <Text variant="heading">{t.theme.reasons}</Text>
        {reasons.length > 0 ? (
          <Card variant="outlined" padding="lg" style={styles.gap}>
            {reasons.map((x) => (
              <View key={x.key} style={styles.reason}>
                <Text variant="bodyStrong" color={x.direction === 'up' ? 'text' : 'textAccent'} style={styles.sign}>
                  {x.direction === 'up' ? '＋' : '－'}
                </Text>
                <Text style={styles.flex}>{x.text}</Text>
                <Text variant="caption" color="textSecondary">
                  {x.direction === 'up' ? t.theme.up : t.theme.down}
                </Text>
              </View>
            ))}
          </Card>
        ) : (
          <Card variant="muted" padding="lg">
            <Text color="textSecondary">{t.theme.noReasons}</Text>
          </Card>
        )}
        {!analysis.hourKnown ? (
          <Text variant="caption" color="textMuted">
            {t.theme.noHour}
          </Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="heading">{t.theme.otherGrades}</Text>
        <Card variant="muted" padding="md" style={styles.gap}>
          {r.theme.grades.map((g) => {
            const mine = g.grade === r.grade.grade;
            return (
              <View key={g.grade} style={[styles.ladder, mine && styles.mine]} accessibilityState={{ selected: mine }}>
                <Badge grade={g.grade as Grade} label={g.grade} />
                <Text variant={mine ? 'bodyStrong' : 'body'} color={mine ? 'text' : 'textSecondary'} style={styles.flex}>
                  {g.title}
                </Text>
                {mine ? (
                  <Text variant="label" color="textAccent">
                    {t.theme.me}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.xl, paddingTop: space.xxl, gap: space.xl, width: '100%', maxWidth: 480, alignSelf: 'center' },
  back: { alignSelf: 'flex-start', marginLeft: -space.md },
  hero: { alignItems: 'center', gap: space.xs },
  gradeRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  gap: { gap: space.sm },
  section: { gap: space.md },
  reason: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  sign: { width: 20, textAlign: 'center' },
  flex: { flex: 1 },
  ladder: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.sm, borderRadius: 10 },
  mine: { backgroundColor: color.surface },
});
