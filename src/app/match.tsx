import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Button, Card, Mascot, Text, color, space } from '@/design';
import { contentByLocale } from '@/content';
import { matchScores, matchText, type MatchPick } from '@/engine';
import { track } from '@/features/analytics/track';
import { InviteButton } from '@/features/match/InviteButton';
import { MatchChart } from '@/features/match/MatchChart';
import { decodeFriend, displayNames, encodeFriend, type Friend } from '@/features/match/code';
import { setPendingFriend } from '@/features/match/pendingFriend';
import { useAnalysis, type Analysis } from '@/features/result/useAnalysis';
import { useI18n } from '@/i18n';

const MAX_WIDTH = 480;
const PAD = space.xl;

/**
 * 링크 하나는 한 번만 센다. 온보딩을 거쳐 온 친구는 처음 본 초대 화면이 뒤에 남아 있어서,
 * 화면마다 세면 두 번이 된다.
 */
const counted = new Set<string>();
const once = (key: string) => !counted.has(key) && !!counted.add(key);

/**
 * 친구와 비교하기. 주소의 # 뒤에 친구 코드가 있으면 비교를, 없으면 링크 보내기를 보여준다.
 * 링크를 받았는데 내 정보가 없으면 먼저 온보딩을 하고 돌아온다 (loading.tsx가 이리로 보낸다).
 */
export default function Match() {
  const state = useAnalysis();
  const { '#': code } = useLocalSearchParams<{ '#'?: string }>();
  const friend = decodeFriend(code);
  const analysis = state.status === 'ready' ? state.analysis : null;
  const me: Friend | null = analysis && {
    nickname: analysis.profile.nickname,
    scores: analysis.main.map((r) => r.percentile),
  };
  // 내가 보낸 링크를 내가 연 경우
  const own = me !== null && code === encodeFriend(me);
  const known = state.status !== 'loading';
  const hasProfile = me !== null;
  const opened = known && friend !== null && !own;

  useEffect(() => {
    if (!opened || !code) return;
    if (once(`open ${code}`)) track('match_open', { has_profile: hasProfile });
    if (hasProfile && once(`view ${code}`)) track('match_view');
  }, [opened, hasProfile, code]);

  if (!known) return <View style={styles.screen} />;
  if (!analysis || !me) return friend && code ? <Invited friend={friend} code={code} /> : <Redirect href="/" />;
  if (!friend || own) return <Invite me={me} brokenLink={!!code && !friend} own={own} />;
  return <Comparison analysis={analysis} me={me} friend={friend} />;
}

function Comparison({ analysis, me, friend }: { analysis: Analysis; me: Friend; friend: Friend }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { main } = analysis;
  const names = displayNames(me.nickname, friend.nickname, t.match.friendSuffix);
  const result = matchScores(main.map((r) => r.theme.theme_id), me.scores, friend.scores);
  const size = Math.min(width, MAX_WIDTH) - PAD * 2 - space.lg * 2;

  const paragraphs = (picks: MatchPick[], section: 'trait' | 'synergy') =>
    picks.map((pick) => {
      const { theme } = main.find((r) => r.theme.theme_id === pick.theme_id)!;
      return (
        <View key={pick.theme_id} style={styles.paragraph}>
          <Text variant="bodyStrong">
            {theme.emoji} {theme.name} · {t.match.kind[pick.kind]}
          </Text>
          <Text color="textSecondary">{matchText(pick, section, contentByLocale[locale].match, names)}</Text>
        </View>
      );
    });

  return (
    <Page>
      <Card padding="lg" style={styles.hero}>
        <Text color="textSecondary" align="center">
          {t.match.pair(names.me, names.friend)}
        </Text>
        <Text variant="title" align="center">
          {t.match.headline(result.similarity)}
        </Text>
        <Text variant="label" color="textAccent">
          {t.match.similarity(result.similarity)}
        </Text>
        <MatchChart main={main} friendScores={friend.scores} names={names} size={size} />
      </Card>
      <Section title={t.match.traits}>{paragraphs(result.traits, 'trait')}</Section>
      <Section title={t.match.synergy}>{paragraphs(result.synergies, 'synergy')}</Section>
      <View style={styles.actions}>
        <InviteButton me={me} label={t.match.sendBack} />
        <Button label={t.match.myResult} variant="secondary" onPress={() => router.replace('/result')} fullWidth />
      </View>
      <Text variant="caption" color="textMuted" align="center">
        {t.settings.disclaimer}
      </Text>
    </Page>
  );
}

/** 링크 보내기 */
function Invite({ me, brokenLink, own }: { me: Friend; brokenLink: boolean; own: boolean }) {
  const { t } = useI18n();
  return (
    <Page>
      <View style={styles.center}>
        <Mascot mood={brokenLink ? 'surprised' : 'happy'} size={120} />
        <Text variant="title" align="center">
          {brokenLink ? t.match.brokenTitle : own ? t.match.ownTitle : t.match.inviteTitle}
        </Text>
        <Text color="textSecondary" align="center">
          {brokenLink ? t.match.brokenBody : t.match.inviteBody}
        </Text>
      </View>
      <View style={styles.actions}>
        <InviteButton me={me} label={t.match.send} />
      </View>
    </Page>
  );
}

/** 링크를 받았지만 아직 내 정보가 없는 사람 */
function Invited({ friend, code }: { friend: Friend; code: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const start = () => {
    setPendingFriend(code);
    router.push('/');
  };
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.center}>
        <Mascot mood="happy" size={140} />
        <Text variant="title" align="center">
          {t.match.invitedTitle(friend.nickname)}
        </Text>
        <Text color="textSecondary" align="center">
          {t.match.invitedBody}
        </Text>
      </View>
      <Button label={t.match.start} onPress={start} fullWidth />
    </ScrollView>
  );
}

function Page({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const router = useRouter();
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
      {children}
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="heading">{title}</Text>
      <Card variant="outlined" padding="lg" style={styles.sectionCard}>
        {children}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: PAD, paddingTop: space.xxl, gap: space.xl, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  back: { alignSelf: 'flex-start', marginLeft: -space.md, marginBottom: -space.md },
  hero: { alignItems: 'center', gap: space.xs, paddingVertical: space.xl },
  center: { alignItems: 'center', gap: space.md, paddingVertical: space.xl },
  section: { gap: space.md },
  sectionCard: { gap: space.lg },
  paragraph: { gap: space.xs },
  actions: { gap: space.md },
});
