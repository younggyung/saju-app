import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { content } from '@/content';
import { Button, Card, Mascot, Text, color, space } from '@/design';
import { describeBirth } from '@/features/onboarding/form';
import { useProfile } from '@/features/profile/ProfileContext';

/** 설정: 내 정보 · 내 정보 지우기 · 앱 정보. 19금(히든 카드)은 결과 화면에서 직접 연다 */
export default function Settings() {
  const router = useRouter();
  const { profile, hydrated, reset } = useProfile();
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

      <Section title="계산 기준">
        <Card variant="outlined" padding="lg" style={styles.gap}>
          <Text color="textSecondary">
            한국 시계는 실제 해의 위치보다 30분쯤 빨라서, 태어난 시간에서 30분을 빼고 봐요. 옛 서머타임도 함께 바로잡아요.
          </Text>
          <Text color="textSecondary">밤 11시 30분부터는 다음 날로 봐요. 만세력마다 기준이 달라 결과가 다를 수 있어요.</Text>
        </Card>
      </Section>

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
