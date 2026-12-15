import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { Mascot, Text, color, radius, space } from '@/design';
import { useProfile } from '@/features/profile/ProfileContext';

const STEPS = ['먹을 가는 중…', '사주팔자를 적는 중…', '여섯 가지 기운을 재는 중…'];

/**
 * 계산 자체는 수 ms면 끝나지만, 결과를 "받는" 기대감을 위해 짧게 보여준다.
 * 동작 줄이기 설정이 켜져 있으면 더 짧게.
 */
const DURATION = 1800;
const DURATION_REDUCED = 600;

export default function Loading() {
  const router = useRouter();
  const { profile, hydrated } = useProfile();
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? DURATION_REDUCED : DURATION;
  const [step, setStep] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!profile) return;
    progress.value = withTiming(1, { duration, easing: Easing.out(Easing.cubic) });
    const stepTimer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), duration / STEPS.length);
    const done = setTimeout(() => router.replace('/result'), duration);
    return () => {
      clearInterval(stepTimer);
      clearTimeout(done);
    };
  }, [profile, duration, progress, router]);

  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  if (!hydrated) return <View style={styles.screen} />;
  if (!profile) return <Redirect href="/" />;

  return (
    <View style={styles.screen}>
      <Mascot mood="default" size={140} />
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text variant="heading" align="center">
          {STEPS[step]}
        </Text>
        <Text color="textSecondary" align="center">
          {profile.nickname}님의 사주를 풀고 있어요
        </Text>
      </View>
      <View style={styles.track} accessibilityRole="progressbar">
        <Animated.View style={[styles.bar, barStyle]} />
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
