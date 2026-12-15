import { StyleSheet, View } from 'react-native';

import { Text, color, radius, space } from '@/design';

/**
 * 웹 대체 구현: AdMob은 웹을 지원하지 않는다. 웹 데모에선 광고가 들어갈 자리만 보여줘서
 * 네이티브와 같은 레이아웃·흐름을 확인할 수 있게 한다.
 */
export function AdBanner() {
  return (
    <View style={styles.slot} accessibilityLabel="광고 자리. 웹 데모에서는 광고가 표시되지 않아요">
      <Text variant="caption" color="textMuted">
        AD · 앱에서는 이 자리에 배너 광고가 나와요
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: color.border,
    borderRadius: radius.md,
    padding: space.md,
  },
});
