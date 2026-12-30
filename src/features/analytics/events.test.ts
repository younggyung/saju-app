import { describe, expect, it } from 'vitest';

import { capturePayload, inAppBrowser, visitSource } from './events';

const base = { search: '', referrer: '', host: 'my.app', userAgent: 'Mozilla/5.0 Safari' };

describe('들어온 경로', () => {
  it('ref → 앱 내 브라우저 → 이전 사이트 → direct 순서', () => {
    const kakao = 'Mozilla/5.0 KAKAOTALK 11.0';
    expect(visitSource({ ...base, search: '?ref=share', userAgent: kakao })).toBe('share');
    expect(visitSource({ ...base, userAgent: kakao })).toBe('kakaotalk');
    expect(visitSource({ ...base, referrer: 'https://www.threads.net/x' })).toBe('www.threads.net');
    expect(visitSource({ ...base, referrer: 'https://my.app/result' })).toBe('direct');
    expect(visitSource(base)).toBe('direct');
  });
  it('ref에 이상한 값이 와도 짧고 안전한 글자만 남긴다', () => {
    expect(visitSource({ ...base, search: `?ref=${encodeURIComponent('<b>홍길동</b>a@b')}` })).toBe('bbab');
    expect(visitSource({ ...base, search: `?ref=${'x'.repeat(99)}` })).toHaveLength(40);
  });
});

it('앱 내 브라우저 구분', () => {
  expect(inAppBrowser('iPhone Instagram 300.0')).toBe('instagram');
  expect(inAppBrowser('Android NAVER(inapp; search; 1000)')).toBe('naver');
  expect(inAppBrowser('Mozilla/5.0 (iPhone) Version/18.0 Safari/604.1')).toBeNull();
});

it('개인 프로필을 만들지 않는 익명 이벤트로 보낸다', () => {
  expect(capturePayload('k', 'v', 'share', { outcome: 'shared' })).toEqual({
    api_key: 'k',
    event: 'share',
    distinct_id: 'v',
    properties: { outcome: 'shared', $process_person_profile: false },
  });
});
