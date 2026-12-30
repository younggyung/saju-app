import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { content } from '@/content';
import { Button, Card, Mascot, SegmentedControl, Text, color, space } from '@/design';
import { LOCALE_OPTIONS, useI18n } from '@/i18n';
import { analyticsEnabled } from '@/features/analytics/track';
import { RemoveAdsCard } from '@/features/purchases/RemoveAdsCard';
import { describeBirth } from '@/features/onboarding/form';
import { useProfile } from '@/features/profile/ProfileContext';

/** 설정: 내 정보 · 내 정보 지우기 · 앱 정보. 19금(히든 카드)은 결과 화면에서 직접 연다 */
export default function Settings() {
  const router = useRouter();
  const { profile, hydrated, reset, setLocale } = useProfile();
  const { t, locale } = useI18n();
  // 정보 지우기는 한 번 더 확인한다 (웹에선 Alert가 동작하지 않아 화면 안에서 확인)
  const [confirmReset, setConfirmReset] = useState(false);

  if (!hydrated) return <View style={styles.screen} />;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const onReset = () => {
    reset();
    router.dismissAll();
    router.replace('/');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.back}>
        <Button label={t.common.back} variant="ghost" size="md" onPress={goBack} />
      </View>
      <Text variant="title">{t.settings.title}</Text>

      <SegmentedControl label={t.settings.language} options={LOCALE_OPTIONS} value={locale} onChange={setLocale} />

      {profile ? (
        <Section title={t.settings.myInfo}>
          <Card variant="outlined" padding="lg" style={styles.gap}>
            <Text variant="bodyStrong">{profile.nickname}</Text>
            <Text color="textSecondary">{describeBirth(profile, t)}</Text>
            <Button
              label={t.result.edit}
              variant="secondary"
              size="md"
              onPress={() => router.push({ pathname: '/', params: { edit: '1' } })}
            />
          </Card>
        </Section>
      ) : null}

      <Section title={t.purchase.title}>
        <RemoveAdsCard />
      </Section>

      {profile ? (
        <Section title={t.settings.data}>
          <Card variant="outlined" padding="lg" style={styles.gap}>
            <Text color="textSecondary">{t.settings.dataNote}</Text>
            {analyticsEnabled ? (
              <Text variant="caption" color="textMuted">
                {t.settings.statsNote}
              </Text>
            ) : null}
            {confirmReset ? (
              <Card variant="muted" padding="md" style={styles.gap}>
                <Text variant="bodyStrong">{t.settings.resetConfirm}</Text>
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <Button label={t.common.cancel} variant="secondary" size="md" fullWidth onPress={() => setConfirmReset(false)} />
                  </View>
                  <View style={styles.flex}>
                    <Button label={t.settings.resetYes} size="md" fullWidth onPress={onReset} />
                  </View>
                </View>
              </Card>
            ) : (
              <Button label={t.settings.reset} variant="ghost" size="md" onPress={() => setConfirmReset(true)} />
            )}
          </Card>
        </Section>
      ) : null}

      <Section title={t.settings.basis}>
        <Card variant="outlined" padding="lg" style={styles.gap}>
          <Text color="textSecondary">{t.settings.basisTime}</Text>
          <Text color="textSecondary">{t.settings.basisDay}</Text>
        </Card>
      </Section>

      <View style={styles.footer}>
        <Mascot mood="sleepy" size={56} animated={false} />
        <Text variant="caption" color="textMuted" align="center">
          {t.settings.version(Constants.expoConfig?.version ?? '-', content.version.slice(0, 10))}
        </Text>
        <Text variant="caption" color="textMuted" align="center">
          {t.settings.disclaimer}
        </Text>
      </View>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="label" color="textSecondary">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.xl, paddingTop: space.xxl, gap: space.xl, width: '100%', maxWidth: 480, alignSelf: 'center' },
  back: { alignSelf: 'flex-start', marginLeft: -space.md, marginBottom: -space.md },
  section: { gap: space.sm },
  gap: { gap: space.md },
  row: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
  footer: { alignItems: 'center', gap: space.xs, marginTop: space.xl },
});
