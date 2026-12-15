import { Redirect, useRouter } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { FlipInEasyY, useReducedMotion } from 'react-native-reanimated';

import { Badge, Button, Card, Text, color, space, themeColor, type Grade, type ThemeId } from '@/design';
import type { ThemeResult } from '@/engine';
import { AdBanner } from '@/features/ads/AdBanner';
import { dateLabel } from '@/features/daily/format';
import { useTodayFortune } from '@/features/daily/useTodayFortune';
import { useProfile } from '@/features/profile/ProfileContext';
import { HiddenCard } from '@/features/result/HiddenCard';
import { rankLabel } from '@/features/result/format';
import { useAnalysis } from '@/features/result/useAnalysis';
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
  const { width } = useWindowDimensions();
  const state = useAnalysis();
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const [sharing, setSharing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { settings, setAdult } = useProfile();
  const reduceMotion = useReducedMotion();
  // 방금 뒤집은 경우에만 뒤집히는 애니메이션 (다시 들어올 땐 그냥 열린 채로)
  const [justRevealed, setJustRevealed] = useState(false);
  const today = useTodayFortune(state.status === 'ready' ? state.analysis.chart : null);

  if (state.status === 'loading') return <View style={styles.screen} />;
  // 입력 정보가 없으면 온보딩으로
  if (state.status === 'empty') return <Redirect href="/" />;
  const result = state.analysis;
  const { profile, main } = result;

  const chartSize = Math.min(width, MAX_WIDTH) - PAD * 2 - SHARE_CARD_PADDING * 2;

  const openTheme = (id: string) => router.push({ pathname: '/theme/[id]', params: { id } });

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
      <View style={styles.topBar}>
        <Button label="⚙️ 설정" variant="ghost" size="md" onPress={() => router.push('/settings')} />
      </View>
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

      {today ? (
        <Card
          variant="outlined"
          padding="lg"
          style={styles.row}
          onPress={() => router.push('/today')}
          accessibilityLabel={`오늘의 운세, ${dateLabel(today.date)}, ${today.keyword}. 자세히 보기`}
        >
          <Text variant="heading">☀️</Text>
          <View style={styles.rowBody}>
            <Text variant="bodyStrong">오늘의 운세</Text>
            <Text variant="caption" color="textSecondary">
              {dateLabel(today.date)} · {today.keyword}
            </Text>
          </View>
          <Text color="textMuted" style={styles.chevron}>›</Text>
        </Card>
      ) : null}

      <View style={styles.section}>
        <Text variant="heading">테마별 풀이</Text>
        {main.map((r) => (
          <ThemeRow key={r.theme.theme_id} result={r} onPress={() => openTheme(r.theme.theme_id)} />
        ))}
      </View>

      <View style={styles.section}>
        <Text variant="heading">보너스 카드</Text>
        {/* 19금 카드는 히든 카드가 있던 자리(맨 뒤)에서 뒤집히도록 뒤로 보낸다 */}
        {[...result.bonus].sort((a, b) => Number(a.theme.adult) - Number(b.theme.adult)).map((r) =>
          r.theme.adult ? (
            <Animated.View key={r.theme.theme_id} entering={justRevealed && !reduceMotion ? FlipInEasyY.duration(600) : undefined}>
              <BonusCard result={r} onPress={() => openTheme(r.theme.theme_id)} />
            </Animated.View>
          ) : (
            <BonusCard key={r.theme.theme_id} result={r} onPress={() => openTheme(r.theme.theme_id)} />
          ),
        )}
        {settings.adult ? (
          <Button
            label="🙈 히든 카드 다시 덮기"
            variant="ghost"
            size="md"
            onPress={() => {
              setJustRevealed(false);
              setAdult(false);
            }}
          />
        ) : (
          <HiddenCard
            onReveal={() => {
              setJustRevealed(true);
              setAdult(true);
            }}
          />
        )}
      </View>

      <AdBanner />

      <Button
        label="정보 수정하기"
        variant="secondary"
        onPress={() => router.push({ pathname: '/', params: { edit: '1' } })}
        fullWidth
      />
    </ScrollView>
  );
}

function ThemeRow({ result: r, onPress }: { result: ThemeResult; onPress: () => void }) {
  const rank = rankLabel(r.percentile);
  return (
    <Card variant="outlined" padding="lg" style={styles.row} onPress={onPress} accessibilityLabel={`${r.theme.name} ${r.grade.grade}등급, ${r.grade.title}. 자세히 보기`}>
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
      <Text color="textMuted" style={styles.chevron}>›</Text>
    </Card>
  );
}

function BonusCard({ result: r, onPress }: { result: ThemeResult; onPress: () => void }) {
  return (
    <Card variant="muted" padding="lg" style={styles.bonus} onPress={onPress}>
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
  content: { padding: PAD, paddingTop: space.lg, gap: space.xxl, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  topBar: { alignSelf: 'flex-end', marginRight: -space.md, marginBottom: -space.lg },
  shareBlock: { gap: space.md },
  section: { gap: space.md },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 7 },
  rowBody: { flex: 1, gap: space.xxs },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  bonus: { gap: space.xs },
  chevron: { fontSize: 22, lineHeight: 22, alignSelf: 'center' },
});
