import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Checkbox, Mascot, SegmentedControl, Text, TextField, color, space, type MascotMood } from '@/design';
import {
  DATE_DIGITS,
  NICKNAME_MAX,
  TIME_DIGITS,
  emptyForm,
  formFromProfile,
  formatDate,
  formatTime,
  isComplete,
  nextDigits,
  validate,
  type CalendarType,
  type FormErrors,
  type OnboardingForm,
} from '@/features/onboarding/form';
import { useProfile } from '@/features/profile/ProfileContext';
import { PRERENDER_ONBOARDING } from '@/features/profile/firstPaint';
import type { Gender } from '@/engine';

const CALENDAR_OPTIONS = [
  { value: 'solar', label: '양력' },
  { value: 'lunar', label: '음력' },
] as const satisfies readonly { value: CalendarType; label: string }[];

const GENDER_OPTIONS = [
  { value: 'female', label: '여성' },
  { value: 'male', label: '남성' },
] as const satisfies readonly { value: Gender; label: string }[];

type Mode = 'toResult' | 'edit' | 'new';

/**
 * 첫 화면. 저장된 프로필이 있으면 바로 결과로 보내고, ?edit=1 이면 저장된 값으로 채운 수정 폼을 보여준다.
 * 모드는 저장소를 다 읽은 순간(hydrated) 한 번만 정한다. 제출로 프로필이 생겨도 결과로 튕기지 않고 로딩으로 가야 하므로.
 *
 * 읽기 전엔 네이티브는 빈 화면, 웹은 새 온보딩을 그린다 → 정적 HTML에 온보딩이 담겨 JS 전에 보인다.
 * 읽은 뒤 'new'로 정해지면 같은 폼이 이어지므로 그 사이 입력한 값이 유지된다 (key가 같아야 한다).
 */
export default function Index() {
  const { profile, hydrated } = useProfile();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const [mode, setMode] = useState<Mode | null>(null);

  if (hydrated && mode === null) setMode(!profile ? 'new' : edit === '1' ? 'edit' : 'toResult');

  if (mode === null && !PRERENDER_ONBOARDING) return <View style={styles.flex} />;
  if (mode === 'toResult') return <Redirect href="/result" />;
  if (mode === 'edit' && profile) return <Onboarding key="edit" initial={formFromProfile(profile)} editing />;
  return <Onboarding key="new" initial={emptyForm} editing={false} />;
}

/** 온보딩: 닉네임 · 생년월일(양/음력) · 태어난 시간(모름 가능) · 성별 */
function Onboarding({ initial, editing }: { initial: OnboardingForm; editing: boolean }) {
  const router = useRouter();
  const { setProfile } = useProfile();
  const [form, setForm] = useState<OnboardingForm>(initial);
  // 처음엔 조용히 두고, 한 번 제출을 시도한 뒤부터 입력할 때마다 다시 검사한다
  const [submitted, setSubmitted] = useState(false);

  const result = submitted ? validate(form) : null;
  const errors: FormErrors = result && !result.ok ? result.errors : {};
  const hasErrors = Object.keys(errors).length > 0;
  const complete = isComplete(form);

  const update = <K extends keyof OnboardingForm>(key: K, value: OnboardingForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = () => {
    setSubmitted(true);
    const r = validate(form);
    if (!r.ok) return;
    setProfile(r.profile);
    router.push('/loading');
  };

  const mood: MascotMood = hasErrors ? 'surprised' : complete ? 'happy' : 'default';

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Mascot mood={mood} size={120} />
          <Card variant="muted" padding="md" style={styles.bubble}>
            <Text align="center">{editing && mood === 'default' ? '고칠 곳이 있으면 바꿔줘. 다시 적어볼게' : greeting(mood, form.nickname.trim())}</Text>
          </Card>
        </View>

        <View style={styles.fields}>
          <TextField
            label="닉네임"
            placeholder="먹물이"
            value={form.nickname}
            onChangeText={(t) => update('nickname', t)}
            maxLength={NICKNAME_MAX}
            autoComplete="nickname"
            returnKeyType="next"
            error={errors.nickname}
          />

          <SegmentedControl
            label="달력"
            options={CALENDAR_OPTIONS}
            value={form.calendar}
            onChange={(v) => update('calendar', v)}
          />

          <View style={styles.group}>
            <TextField
              label="생년월일"
              placeholder="1998.04.29"
              value={formatDate(form.birthDate)}
              onChangeText={(t) => update('birthDate', nextDigits(form.birthDate, formatDate(form.birthDate), t, DATE_DIGITS))}
              keyboardType="number-pad"
              inputMode="numeric"
              autoComplete="birthdate-full"
              error={errors.birthDate}
            />
            {form.calendar === 'lunar' ? (
              <Checkbox label="윤달이에요" checked={form.isLeapMonth} onChange={(v) => update('isLeapMonth', v)} />
            ) : null}
          </View>

          <View style={styles.group}>
            <TextField
              label="태어난 시간"
              placeholder={form.timeUnknown ? '몰라도 괜찮아요' : '14:30'}
              value={form.timeUnknown ? '' : formatTime(form.birthTime)}
              onChangeText={(t) => update('birthTime', nextDigits(form.birthTime, formatTime(form.birthTime), t, TIME_DIGITS))}
              editable={!form.timeUnknown}
              keyboardType="number-pad"
              inputMode="numeric"
              error={form.timeUnknown ? undefined : errors.birthTime}
              helper={form.timeUnknown ? '시간 없이 볼게요. 나중에 입력하면 더 정확해져요' : '24시간제로 입력해 주세요'}
            />
            <Checkbox label="시간을 몰라요" checked={form.timeUnknown} onChange={(v) => update('timeUnknown', v)} />
          </View>

          <SegmentedControl
            label="성별"
            options={GENDER_OPTIONS}
            value={form.gender}
            onChange={(v) => update('gender', v)}
            error={errors.gender}
          />
        </View>

        <Button label={editing ? '이대로 다시 보기' : '내 사주 보기'} onPress={onSubmit} disabled={!complete} fullWidth />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function greeting(mood: MascotMood, nickname: string): string {
  if (mood === 'surprised') return '어라, 다시 한 번 확인해 줄래?';
  if (mood === 'happy') return `${nickname}! 준비 다 됐어. 먹을 갈아볼게`;
  return '안녕! 나는 먹물 정령이야.\n네 사주를 먹으로 적어줄게';
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: color.bg },
  content: {
    padding: space.xl,
    paddingTop: space.xxxl,
    gap: space.xxl,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  hero: { alignItems: 'center', gap: space.md },
  bubble: { alignSelf: 'stretch' },
  fields: { gap: space.xl },
  group: { gap: space.sm },
});
