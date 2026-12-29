import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Text, space } from '@/design';
import { useI18n } from '@/i18n';

import { RemoveAdsLink } from './RemoveAdsLink';
import { pickBannerUnit } from './unit';

type AdsModule = typeof import('react-native-google-mobile-ads');

// Expo Go에는 AdMob 네이티브 모듈이 없다. import만 해도 앱이 죽으므로 개발 빌드에서만 불러온다
const Ads: AdsModule | null =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient
    ? null
    : // eslint-disable-next-line @typescript-eslint/no-require-imports
      (require('react-native-google-mobile-ads') as AdsModule);

let initialized: Promise<unknown> | null = null;
function ensureInitialized(ads: AdsModule) {
  initialized ??= ads.default().initialize();
  return initialized;
}

const realId = Platform.select({
  android: process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID,
  ios: process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS,
});

/** 화면 흐름 사이에 넣는 배너. 못 불러오면(노필·오프라인) 자리를 차지하지 않고 사라진다 */
export function AdBanner() {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  if (!Ads || failed) return null;
  void ensureInitialized(Ads);

  const unitId = pickBannerUnit({ isDev: __DEV__, realId, testId: Ads.TestIds.ADAPTIVE_BANNER });
  return (
    <View style={styles.wrap}>
      <Text variant="caption" color="textMuted">
        {t.ad.tag}
      </Text>
      <Ads.BannerAd
        unitId={unitId}
        size={Ads.BannerAdSize.INLINE_ADAPTIVE_BANNER}
        onAdFailedToLoad={() => setFailed(true)}
      />
      <RemoveAdsLink />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.xs },
});
