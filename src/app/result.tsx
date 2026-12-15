import { Redirect, useRouter } from 'expo-router';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { calibration, content } from '@/content';
import { Badge, Button, Card, Text, color, space, themeColor, type Grade, type ThemeId } from '@/design';
import { analyze, type ThemeResult } from '@/engine';
import { useProfile } from '@/features/profile/ProfileContext';
import { rankLabel } from '@/features/result/format';
import { SHARE_CARD_PADDING, ShareCard } from '@/features/share/ShareCard';
import { appUrl, shareResult, type ShareOutcome } from '@/features/share/shareResult';
import { shareText } from '@/features/share/text';

const MAX_WIDTH = 480;
const PAD = space.xl;

const SHARE_NOTICE: Partial<Record<ShareOutcome, string>> = {
  copied: '공유 문구와 링크를 복사했어요. 붙여넣기 해 보세요!',
  unavailable: '이 브라우저에서는 공유를 지원하지 않아요',
};

export default function Result() {
  const router = useRouter();
  const { profile } = useProfile();
  const { width } = useWindowDimensions();
  const result = useMemo(() => (profile ? analyze(profile.birth, content, calibration) : null), [profile]);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const [sharing, setSharing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // 새로고침 등으로 입력 정보가 없으면 온보딩으로
  if (!profile || !result) return <Redirect href="/" />;

  const chartSize = Math.min(width, MAX_WIDTH) - PAD * 2 - SHARE_CARD_PADDING * 2;
  const main = [...result.main].sort((a, b) => a.theme.order - b.theme.order);

  const onShare = async () => {
    setSharing(true);
    setNotice(null);
    try {
      const text = shareText({ nickname: profile.nickname, title: result.title.label, top: result.title.top }, appUrl());
      const outcome = await shareResult(cardRef, text);
      setNotice(SHARE_NOTICE[outcome] ?? null);
    } catch {
      setNotice('공유하지 못했어요. 잠시 뒤에 다시 시도해 주세요');
    } finally {
      setSharing(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.shareBlock}>
        <ShareCard
          ref={cardRef}
          nickname={profile.nickname}
          title={result.title.label}
          top={result.title.top}
          main={main}
          hourKnown={result.hourKnown}
          chartSize={chartSize}
        />
        <Button label="결과 공유하기" onPress={onShare} loading={sharing} fullWidth />
        {notice ? (
          <Text variant="caption" color="textSecondary" align="center" accessibilityLiveRegion="polite">
            {notice}
          </Text>
        ) : null}
      </View>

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
  shareBlock: { gap: space.md },
  section: { gap: space.md },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 7 },
  rowBody: { flex: 1, gap: space.xxs },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  bonus: { gap: space.xs },
});
