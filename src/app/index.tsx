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
  type FormErrors,
  type OnboardingForm,
} from '@/features/onboarding/form';
import { useI18n, type Messages } from '@/i18n';
import { track } from '@/features/analytics/track';
import { useProfile } from '@/features/profile/ProfileContext';
import { PRERENDER_ONBOARDING } from '@/features/profile/firstPaint';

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
  const { setProfile, setLocale } = useProfile();
  const { t, locale } = useI18n();
  const [form, setForm] = useState<OnboardingForm>(initial);
  // 처음엔 조용히 두고, 한 번 제출을 시도한 뒤부터 입력할 때마다 다시 검사한다
  const [submitted, setSubmitted] = useState(false);

  const result = submitted ? validate(form, t) : null;
  const errors: FormErrors = result && !result.ok ? result.errors : {};
  const hasErrors = Object.keys(errors).length > 0;
  const complete = isComplete(form);

  const update = <K extends keyof OnboardingForm>(key: K, value: OnboardingForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = () => {
    setSubmitted(true);
    const r = validate(form, t);
    if (!r.ok) return;
    setProfile(r.profile);
    track('onboarding_submit');
    router.push('/loading');
  };

  const mood: MascotMood = hasErrors ? 'surprised' : complete ? 'happy' : 'default';

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* 버튼에는 바꿀 언어의 이름을 그 언어로 적는다 */}
        <View style={styles.language}>
          <Button
            label={locale === 'ko' ? 'English' : '한국어'}
            variant="ghost"
            size="md"
            onPress={() => setLocale(locale === 'ko' ? 'en' : 'ko')}
          />
        </View>
        <View style={styles.hero}>
          <Mascot mood={mood} size={120} />
          <Card variant="muted" padding="md" style={styles.bubble}>
            <Text align="center">{greeting(mood, form.nickname.trim(), editing, t)}</Text>
          </Card>
        </View>

        <View style={styles.fields}>
          <TextField
            label={t.onboarding.nickname}
            placeholder={t.onboarding.nicknamePlaceholder}
            value={form.nickname}
            onChangeText={(t) => update('nickname', t)}
            maxLength={NICKNAME_MAX}
            autoComplete="nickname"
            returnKeyType="next"
            error={errors.nickname}
          />

          <SegmentedControl
            label={t.onboarding.calendar}
            options={[
              { value: 'solar', label: t.onboarding.solar },
              { value: 'lunar', label: t.onboarding.lunar },
            ]}
            value={form.calendar}
            onChange={(v) => update('calendar', v)}
          />

          <View style={styles.group}>
            <TextField
              label={t.onboarding.birthDate}
              placeholder="1998.04.29"
              value={formatDate(form.birthDate)}
              onChangeText={(t) => update('birthDate', nextDigits(form.birthDate, formatDate(form.birthDate), t, DATE_DIGITS))}
              keyboardType="number-pad"
              inputMode="numeric"
              autoComplete="birthdate-full"
              error={errors.birthDate}
            />
            {form.calendar === 'lunar' ? (
              <Checkbox label={t.onboarding.leapMonth} checked={form.isLeapMonth} onChange={(v) => update('isLeapMonth', v)} />
            ) : null}
          </View>

          <View style={styles.group}>
            <TextField
              label={t.onboarding.birthTime}
              placeholder={form.timeUnknown ? t.onboarding.birthTimeUnknownPlaceholder : '14:30'}
              value={form.timeUnknown ? '' : formatTime(form.birthTime)}
              onChangeText={(t) => update('birthTime', nextDigits(form.birthTime, formatTime(form.birthTime), t, TIME_DIGITS))}
              editable={!form.timeUnknown}
              keyboardType="number-pad"
              inputMode="numeric"
              error={form.timeUnknown ? undefined : errors.birthTime}
              helper={form.timeUnknown ? t.onboarding.birthTimeUnknownHelper : t.onboarding.birthTimeHelper}
            />
            <Checkbox label={t.onboarding.timeUnknown} checked={form.timeUnknown} onChange={(v) => update('timeUnknown', v)} />
          </View>

          <SegmentedControl
            label={t.onboarding.gender}
            options={[
              { value: 'female', label: t.onboarding.female },
              { value: 'male', label: t.onboarding.male },
            ]}
            value={form.gender}
            onChange={(v) => update('gender', v)}
            error={errors.gender}
          />
        </View>

        <Button label={editing ? t.onboarding.submitEdit : t.onboarding.submit} onPress={onSubmit} disabled={!complete} fullWidth />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function greeting(mood: MascotMood, nickname: string, editing: boolean, t: Messages): string {
  if (mood === 'surprised') return t.onboarding.greetingError;
  if (mood === 'happy') return t.onboarding.greetingReady(nickname);
  return editing ? t.onboarding.greetingEdit : t.onboarding.greetingDefault;
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: color.bg },
  content: {
    padding: space.xl,
    paddingTop: space.lg,
    gap: space.xxl,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  language: { alignSelf: 'flex-end', marginRight: -space.md, marginBottom: -space.xl },
  hero: { alignItems: 'center', gap: space.md },
  bubble: { alignSelf: 'stretch' },
  fields: { gap: space.xl },
  group: { gap: space.sm },
});
