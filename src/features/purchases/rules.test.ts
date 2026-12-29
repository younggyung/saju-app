import { PURCHASES_ERROR_CODE } from '@revenuecat/purchases-typescript-internal';
import { describe, expect, it } from 'vitest';

import { AD_FREE, isAdFree, outcomeFromError, pickApiKey } from './rules';

describe('광고 제거 권한', () => {
  it('ad_free가 활성일 때만 true', () => {
    expect(isAdFree({ entitlements: { active: { [AD_FREE]: {} } } })).toBe(true);
    expect(isAdFree({ entitlements: { active: { other: {} } } })).toBe(false);
    expect(isAdFree({ entitlements: { active: {} } })).toBe(false);
  });
});

describe('RevenueCat 키', () => {
  const keys = { testKey: 'test_x', storeKey: 'store_x' };
  it('배포 빌드에는 Test Store 키를 절대 쓰지 않는다', () => {
    expect(pickApiKey({ isDev: false, isExpoGo: false, ...keys })).toBe('store_x');
    expect(pickApiKey({ isDev: false, isExpoGo: false, testKey: 'test_x' })).toBeNull();
  });
  it('개발 빌드는 Test Store 키 우선, 없으면 스토어 키', () => {
    expect(pickApiKey({ isDev: true, isExpoGo: false, ...keys })).toBe('test_x');
    expect(pickApiKey({ isDev: true, isExpoGo: false, storeKey: 'store_x' })).toBe('store_x');
  });
  it('Expo Go에는 스토어 키를 넣지 않는다', () => {
    expect(pickApiKey({ isDev: true, isExpoGo: true, ...keys })).toBe('test_x');
    expect(pickApiKey({ isDev: true, isExpoGo: true, storeKey: 'store_x' })).toBeNull();
  });
  it('키가 없거나 빈 값이면 결제를 끈다', () => {
    expect(pickApiKey({ isDev: true, isExpoGo: false, testKey: '', storeKey: '' })).toBeNull();
  });
});

describe('결제 오류 → 결과', () => {
  it('SDK의 오류 코드와 맞다', () => {
    const of = (code: PURCHASES_ERROR_CODE) => outcomeFromError({ code });
    expect(of(PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR)).toBe('cancelled');
    expect(of(PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR)).toBe('pending');
    expect(of(PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR)).toBe('alreadyOwned');
    expect(of(PURCHASES_ERROR_CODE.NETWORK_ERROR)).toBe('failed');
  });
  it('취소 표시와 알 수 없는 오류', () => {
    expect(outcomeFromError({ userCancelled: true })).toBe('cancelled');
    expect(outcomeFromError(new Error('x'))).toBe('failed');
    expect(outcomeFromError(undefined)).toBe('failed');
  });
});
