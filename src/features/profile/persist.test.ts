import { describe, expect, it } from 'vitest';

import { DEFAULT_SAVED, parseSaved, serialize, type Saved } from './persist';

const saved: Saved = {
  profile: {
    nickname: '먹물이',
    birth: { year: 1998, month: 4, day: 29, hour: 7, minute: 30, isLunar: false, isLeapMonth: false, gender: 'male' },
  },
  settings: { adult: true, locale: 'en' },
};

describe('persist', () => {
  it('저장했다 읽으면 그대로', () => {
    expect(parseSaved(serialize(saved))).toEqual(saved);
  });

  it('시간 모름(null)도 그대로', () => {
    const s = { ...saved, profile: { ...saved.profile!, birth: { ...saved.profile!.birth, hour: null, minute: null } } };
    expect(parseSaved(serialize(s))).toEqual(s);
  });

  it('없음 / 깨진 JSON / 다른 버전 → 기본값', () => {
    expect(parseSaved(null)).toEqual(DEFAULT_SAVED);
    expect(parseSaved('{oops')).toEqual(DEFAULT_SAVED);
    expect(parseSaved(JSON.stringify({ v: 2, ...saved }))).toEqual(DEFAULT_SAVED);
    expect(parseSaved('[]')).toEqual(DEFAULT_SAVED);
  });

  it('프로필 모양이 이상하면 프로필만 버리고 설정은 살린다', () => {
    const broken = JSON.stringify({ v: 1, profile: { nickname: '먹물이', birth: { year: '1998' } }, settings: { adult: true } });
    expect(parseSaved(broken)).toEqual({ profile: null, settings: { adult: true, locale: null } });
  });

  it('성별·닉네임이 잘못되면 프로필 무효', () => {
    const bad = (patch: object) => serialize({ ...saved, profile: { ...saved.profile!, ...patch } as never });
    expect(parseSaved(bad({ nickname: '  ' })).profile).toBeNull();
    expect(parseSaved(bad({ birth: { ...saved.profile!.birth, gender: 'x' } })).profile).toBeNull();
  });

  it('adult는 정확히 true일 때만 켜진다', () => {
    expect(parseSaved(JSON.stringify({ v: 1, profile: null, settings: { adult: 'yes' } })).settings.adult).toBe(false);
  });

  it('언어: 모르는 값이나 언어 기능 이전 저장값은 null (기기 언어를 따름)', () => {
    const locale = (settings: object) => parseSaved(JSON.stringify({ v: 1, profile: null, settings })).settings.locale;
    expect(locale({ adult: false })).toBeNull();
    expect(locale({ adult: false, locale: 'fr' })).toBeNull();
    expect(locale({ adult: false, locale: 'en' })).toBe('en');
  });
});
