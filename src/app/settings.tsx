import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { content } from '@/content';
import { Button, Card, Mascot, Text, Toggle, color, space } from '@/design';
import { describeBirth } from '@/features/onboarding/form';
import { useProfile } from '@/features/profile/ProfileContext';

/** 설정: 내 정보 · 19금 모드 · 내 정보 지우기 · 앱 정보 */
export default function Settings() {
  const router = useRouter();
  const { profile, settings, hydrated, setAdult, reset } = useProfile();
  // 19금 켜기와 정보 지우기는 한 번 더 확인한다 (웹에선 Alert가 동작하지 않아 화면 안에서 확인)
  const [confirmAdult, setConfirmAdult] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!hydrated) return <View style={styles.screen} />;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const onToggleAdult = (next: boolean) => {
    if (next) setConfirmAdult(true);
    else {
      setConfirmAdult(false);
      setAdult(false);
    }
  };

  const onReset = () => {
    reset();
    router.dismissAll();
    router.replace('/');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.back}>
        <Button label="← 뒤로" variant="ghost" size="md" onPress={goBack} />
      </View>
      <Text variant="title">설정</Text>

      {profile ? (
        <Section title="내 정보">
          <Card variant="outlined" padding="lg" style={styles.gap}>
            <Text variant="bodyStrong">{profile.nickname}</Text>
            <Text color="textSecondary">{describeBirth(profile)}</Text>
            <Button
              label="정보 수정하기"
              variant="secondary"
              size="md"
              onPress={() => router.push({ pathname: '/', params: { edit: '1' } })}
            />
          </Card>
        </Section>
      ) : null}

      <Section title="표시">
        <Card variant="outlined" padding="lg" style={styles.gap}>
          <Toggle
            label="19금 모드 🔞"
            description="결과에 '변태력' 보너스 카드가 나와요. 성적인 농담이 포함돼요."
            value={settings.adult || confirmAdult}
            onChange={onToggleAdult}
          />
          {confirmAdult && !settings.adult ? (
            <Card variant="muted" padding="md" style={styles.gap}>
              <Text variant="bodyStrong">만 19세 이상인가요?</Text>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Button label="취소" variant="secondary" size="md" fullWidth onPress={() => setConfirmAdult(false)} />
                </View>
                <View style={styles.flex}>
                  <Button
                    label="네, 맞아요"
                    size="md"
                    fullWidth
                    onPress={() => {
                      setAdult(true);
                      setConfirmAdult(false);
                    }}
                  />
                </View>
              </View>
            </Card>
          ) : null}
        </Card>
      </Section>

      {profile ? (
        <Section title="데이터">
          <Card variant="outlined" padding="lg" style={styles.gap}>
            <Text color="textSecondary">입력한 정보는 이 기기에만 저장돼요. 서버로 보내지 않아요.</Text>
            {confirmReset ? (
              <Card variant="muted" padding="md" style={styles.gap}>
                <Text variant="bodyStrong">닉네임·생년월일과 설정을 모두 지울까요?</Text>
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <Button label="취소" variant="secondary" size="md" fullWidth onPress={() => setConfirmReset(false)} />
                  </View>
                  <View style={styles.flex}>
                    <Button label="지우기" size="md" fullWidth onPress={onReset} />
                  </View>
                </View>
              </Card>
            ) : (
              <Button label="내 정보 지우기" variant="ghost" size="md" onPress={() => setConfirmReset(true)} />
            )}
          </Card>
        </Section>
      ) : null}

      <View style={styles.footer}>
        <Mascot mood="sleepy" size={56} animated={false} />
        <Text variant="caption" color="textMuted" align="center">
          사주 육각형 v{Constants.expoConfig?.version ?? '-'} · 콘텐츠 {content.version.slice(0, 10)}
        </Text>
        <Text variant="caption" color="textMuted" align="center">
          재미로 보는 사주예요. 중요한 결정은 스스로!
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
