import { describe, expect, it } from 'vitest';

import { pickBannerUnit } from './unit';

describe('배너 광고 단위 ID', () => {
  const testId = 'test-unit';
  it('개발 빌드는 실제 ID가 있어도 테스트 ID', () => {
    expect(pickBannerUnit({ isDev: true, realId: 'real', testId })).toBe(testId);
  });
  it('배포 빌드라도 실제 ID가 없으면 테스트 ID', () => {
    expect(pickBannerUnit({ isDev: false, realId: undefined, testId })).toBe(testId);
    expect(pickBannerUnit({ isDev: false, realId: '', testId })).toBe(testId);
  });
  it('배포 빌드 + 실제 ID일 때만 실제 ID', () => {
    expect(pickBannerUnit({ isDev: false, realId: 'real', testId })).toBe('real');
  });
});
