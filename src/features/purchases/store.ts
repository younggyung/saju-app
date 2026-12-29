import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import { isAdFree, outcomeFromError, pickApiKey } from './rules';
import type { PurchaseStore } from './types';

// RevenueCat의 공개용 SDK 키. 앱에 들어가도 되는 값이다 (비밀 키 sk_...는 절대 넣지 않는다)
const apiKey = pickApiKey({
  isDev: __DEV__,
  isExpoGo: Constants.executionEnvironment === ExecutionEnvironment.StoreClient,
  testKey: process.env.EXPO_PUBLIC_REVENUECAT_TEST_KEY,
  storeKey: Platform.select({
    ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
    android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  }),
});

let configured = false;
/** 처음 쓸 때 한 번만 설정한다. 키가 없으면 false */
function ready(): boolean {
  if (!apiKey) return false;
  if (!configured) {
    Purchases.configure({ apiKey });
    configured = true;
  }
  return true;
}

/** 한 번 구매 상품은 현재 offering의 Lifetime 패키지로 등록한다. 다른 패키지(구독)를 잘못 팔지 않게 이것만 본다 */
async function lifetimePackage(): Promise<PurchasesPackage | null> {
  if (!ready()) return null;
  return (await Purchases.getOfferings()).current?.lifetime ?? null;
}

export const purchaseStore: PurchaseStore = {
  kind: 'store',

  watch: (onChange) => {
    if (!ready()) {
      onChange(false);
      return () => {};
    }
    let alive = true;
    let known = false;
    const listener = (info: CustomerInfo) => {
      known = true;
      if (alive) onChange(isAdFree(info));
    };
    Purchases.addCustomerInfoUpdateListener(listener);
    // SDK가 마지막 상태를 기기에 저장해 둬서 오프라인이어도 산 사람은 그대로다
    Purchases.getCustomerInfo().then(listener, () => {
      // 그사이 알림으로 상태를 받았다면 조회 실패로 덮어쓰지 않는다
      if (alive && !known) onChange(false);
    });
    return () => {
      alive = false;
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  },

  loadOffer: async () => {
    try {
      const pkg = await lifetimePackage();
      return pkg && { price: pkg.product.priceString };
    } catch {
      return null;
    }
  },

  purchase: async () => {
    try {
      const pkg = await lifetimePackage();
      if (!pkg) return 'failed';
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      return isAdFree(customerInfo) ? 'purchased' : 'notActivated';
    } catch (e) {
      return outcomeFromError(e);
    }
  },

  restore: async () => {
    if (!ready()) return 'failed';
    try {
      return isAdFree(await Purchases.restorePurchases()) ? 'restored' : 'nothing';
    } catch {
      return 'failed';
    }
  },
};
