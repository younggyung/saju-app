const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

/**
 * Expo 기본값 singleTask는 결제 중 본인 인증하러 은행 앱에 다녀오면 결제 창이 닫혀 취소될 수 있다.
 * RevenueCat 권장대로 singleTop으로 바꾼다.
 */
module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    AndroidConfig.Manifest.getMainActivityOrThrow(c.modResults).$['android:launchMode'] = 'singleTop';
    return c;
  });
