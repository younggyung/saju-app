import { StyleSheet, Text, View } from 'react-native';

import { content } from '@/content';

// 임시 화면: Expo 세팅 확인용. 디자인 시스템 작업에서 온보딩 화면으로 교체한다.
export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>사주 육각형</Text>
      <Text style={styles.caption}>콘텐츠 v{content.version} · 테마 {content.themes.length}개</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 28, fontWeight: '700' },
  caption: { fontSize: 14, opacity: 0.6 },
});
