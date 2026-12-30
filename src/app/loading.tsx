import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FillView, Mascot, Text, color, radius, space, useReducedMotion } from '@/design';
import { useI18n } from '@/i18n';
import { getPendingFriend, setPendingFriend } from '@/features/match/pendingFriend';
import { useProfile } from '@/features/profile/ProfileContext';

/**
 * 계산 자체는 수 ms면 끝나지만, 결과를 "받는" 기대감을 위해 짧게 보여준다.
 * 동작 줄이기 설정이 켜져 있으면 더 짧게.
 */
const DURATION = 1800;
const DURATION_REDUCED = 600;

export default function Loading() {
  const router = useRouter();
  const { t } = useI18n();
  const steps = t.loading.steps;
  const stepCount = steps.length;
  const { profile, hydrated } = useProfile();
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? DURATION_REDUCED : DURATION;
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!profile) return;
    const stepTimer = setInterval(() => setStep((s) => Math.min(s + 1, stepCount - 1)), duration / stepCount);
    const done = setTimeout(() => {
      // 비교 링크를 받고 온 사람은 결과 대신 비교 화면으로
      const friend = getPendingFriend();
      setPendingFriend(null);
      // params의 '#'은 라우터가 '#='로 잘못 적어서 주소 문자열로 넘긴다
      if (friend) router.replace(`/match#${friend}`);
      else router.replace('/result');
    }, duration);
    return () => {
      clearInterval(stepTimer);
      clearTimeout(done);
    };
  }, [profile, duration, router, stepCount]);

  if (!hydrated) return <View style={styles.screen} />;
  if (!profile) return <Redirect href="/" />;

  return (
    <View style={styles.screen}>
      <Mascot mood="default" size={140} />
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text variant="heading" align="center">
          {steps[step]}
        </Text>
        <Text color="textSecondary" align="center">
          {t.loading.subtitle(profile.nickname)}
        </Text>
      </View>
      <View style={styles.track} accessibilityRole="progressbar">
        <FillView duration={duration} style={styles.bar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl, padding: space.xl, backgroundColor: color.bg },
  copy: { gap: space.xs },
  track: { width: 200, height: 6, borderRadius: radius.pill, backgroundColor: color.surfaceMuted, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: radius.pill, backgroundColor: color.primary },
});
