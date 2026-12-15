import { Redirect, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { calibration, content } from '@/content';
import { Badge, Button, Card, Mascot, Text, color, space, type Grade } from '@/design';
import { analyze } from '@/engine';
import { useProfile } from '@/features/profile/ProfileContext';

/**
 * 임시 결과 화면 — 온보딩 → 엔진 연결 확인용.
 * 다음 작업(로딩 + 육각형 그래프 + 칭호 + 보너스 카드)에서 교체한다.
 */
export default function Result() {
  const router = useRouter();
  const { profile } = useProfile();
  const result = useMemo(() => (profile ? analyze(profile.birth, content, calibration) : null), [profile]);

  // 새로고침 등으로 입력 정보가 없으면 온보딩으로
  if (!profile || !result) return <Redirect href="/" />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Mascot mood="happy" size={100} />
        <Text variant="caption" color="textSecondary">
          {profile.nickname}님은
        </Text>
        <Text variant="title" align="center">
          {result.title.label}
        </Text>
        {!result.hourKnown ? <Badge label="시간 입력 시 더 정확해요" tone="accent" /> : null}
      </View>

      <Card padding="lg" style={styles.list}>
        {result.main.map((r) => (
          <View key={r.theme.theme_id} style={styles.row}>
            <Text style={styles.name}>
              {r.theme.emoji} {r.theme.name}
            </Text>
            <Text variant="caption" color="textSecondary">
              상위 {Math.max(1, 100 - r.percentile)}%
            </Text>
            <Badge grade={r.grade.grade as Grade} label={r.grade.grade} />
          </View>
        ))}
      </Card>

      <Button label="다시 입력하기" variant="secondary" onPress={() => router.back()} fullWidth />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.xl, paddingTop: space.xxxl, gap: space.xl, width: '100%', maxWidth: 480, alignSelf: 'center' },
  hero: { alignItems: 'center', gap: space.sm },
  list: { gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  name: { flex: 1 },
});
