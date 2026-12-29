import { StyleSheet, View } from 'react-native';

import { Text, color, radius, space } from '@/design';
import { useI18n } from '@/i18n';

import { RemoveAdsLink } from './RemoveAdsLink';

/**
 * 웹 대체 구현: AdMob은 웹을 지원하지 않는다. 웹 데모에선 광고가 들어갈 자리만 보여줘서
 * 네이티브와 같은 레이아웃·흐름을 확인할 수 있게 한다.
 */
export function AdBanner() {
  const { t } = useI18n();
  return (
    <View style={styles.wrap}>
      <View style={styles.slot} accessibilityLabel={t.ad.label}>
        <Text variant="caption" color="textMuted">
          {t.ad.text}
        </Text>
      </View>
      <RemoveAdsLink />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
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
