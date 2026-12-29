import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Info = { entitlements: { active: Record<string, unknown> } };
const FREE: Info = { entitlements: { active: {} } };
const PAID: Info = { entitlements: { active: { ad_free: {} } } };

const sdk = vi.hoisted(() => ({
  configure: vi.fn(),
  getCustomerInfo: vi.fn(),
  getOfferings: vi.fn(),
  purchasePackage: vi.fn(),
  restorePurchases: vi.fn(),
  addCustomerInfoUpdateListener: vi.fn(),
  removeCustomerInfoUpdateListener: vi.fn(),
}));
vi.mock('react-native-purchases', () => ({ default: sdk }));
vi.mock('react-native', () => ({ Platform: { select: (o: Record<string, unknown>) => o.ios } }));
vi.mock('expo-constants', () => ({
  default: { executionEnvironment: 'bare' },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}));

const lifetime = { product: { priceString: '₩3,300' } };

async function load(key = 'test_x') {
  vi.resetModules();
  vi.stubGlobal('__DEV__', true);
  vi.stubEnv('EXPO_PUBLIC_REVENUECAT_TEST_KEY', key);
  vi.stubEnv('EXPO_PUBLIC_REVENUECAT_IOS_KEY', '');
  return (await import('./store')).purchaseStore;
}

beforeEach(() => {
  vi.resetAllMocks();
  sdk.getOfferings.mockResolvedValue({ current: { lifetime } });
  sdk.getCustomerInfo.mockResolvedValue(FREE);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('RevenueCat 결제', () => {
  it('키가 없으면 SDK를 건드리지 않고 광고를 보여준다', async () => {
    const store = await load('');
    const seen: boolean[] = [];
    store.watch((x) => seen.push(x));
    expect(seen).toEqual([false]);
    expect(await store.loadOffer()).toBeNull();
    expect(await store.purchase()).toBe('failed');
    expect(sdk.configure).not.toHaveBeenCalled();
  });

  it('SDK 설정은 한 번만, 가격은 스토어 값 그대로', async () => {
    const store = await load();
    expect(await store.loadOffer()).toEqual({ price: '₩3,300' });
    await store.loadOffer();
    expect(sdk.configure).toHaveBeenCalledTimes(1);
  });

  it('Lifetime 상품이 없으면 다른 상품을 대신 팔지 않는다', async () => {
    sdk.getOfferings.mockResolvedValue({ current: { lifetime: null, availablePackages: [{ packageType: 'MONTHLY' }] } });
    const store = await load();
    expect(await store.loadOffer()).toBeNull();
    expect(await store.purchase()).toBe('failed');
    expect(sdk.purchasePackage).not.toHaveBeenCalled();
  });

  it('결제 결과: 완료 · 권한 미반영 · 취소', async () => {
    const store = await load();
    sdk.purchasePackage.mockResolvedValueOnce({ customerInfo: PAID });
    expect(await store.purchase()).toBe('purchased');
    sdk.purchasePackage.mockResolvedValueOnce({ customerInfo: FREE });
    expect(await store.purchase()).toBe('notActivated');
    sdk.purchasePackage.mockRejectedValueOnce({ userCancelled: true });
    expect(await store.purchase()).toBe('cancelled');
  });

  it('복원 결과: 있음 · 없음 · 실패', async () => {
    const store = await load();
    sdk.restorePurchases.mockResolvedValueOnce(PAID).mockResolvedValueOnce(FREE).mockRejectedValueOnce(new Error());
    expect([await store.restore(), await store.restore(), await store.restore()]).toEqual(['restored', 'nothing', 'failed']);
  });

  it('구매 알림 뒤에 조회가 실패해도 산 상태를 지킨다', async () => {
    let fail = () => {};
    sdk.getCustomerInfo.mockReturnValue(new Promise((_, reject) => (fail = () => reject(new Error()))));
    const store = await load();
    const seen: boolean[] = [];
    const stop = store.watch((x) => seen.push(x));
    sdk.addCustomerInfoUpdateListener.mock.calls[0][0](PAID);
    fail();
    await new Promise((r) => setTimeout(r));
    expect(seen).toEqual([true]);
    stop();
    expect(sdk.removeCustomerInfoUpdateListener).toHaveBeenCalledTimes(1);
  });
});
