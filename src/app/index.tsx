import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { content } from '@/content';
import { Button, Mascot, Text, color, space } from '@/design';

// 임시 첫 화면. 온보딩 화면 작업에서 교체한다.
export default function Index() {
  return (
    <View style={styles.container}>
      <Mascot mood="happy" size={140} />
      <View style={styles.copy}>
        <Text variant="display" align="center">
          사주 육각형
        </Text>
        <Text color="textSecondary" align="center">
          먹물 정령이 내 사주를 6가지 테마로 풀어드려요
        </Text>
        <Text variant="caption" color="textMuted" align="center">
          콘텐츠 v{content.version} · 테마 {content.themes.length}개
        </Text>
      </View>
      <Link href="/catalog" asChild>
        <Button label="디자인 시스템 보기" variant="secondary" />
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xl,
    padding: space.xl,
    backgroundColor: color.bg,
  },
  copy: { gap: space.sm },
});
