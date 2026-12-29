import { describe, expect, it } from 'vitest';

import { messages } from '@/i18n';

import { describeBirth, emptyForm, formFromProfile, formatDate, formatTime, isComplete, nextDigits, validate, type OnboardingForm } from './form';

const TODAY = new Date(2026, 11, 15); // 2026-12-15

const filled: OnboardingForm = {
  ...emptyForm,
  nickname: '먹물',
  birthDate: '19980429',
  birthTime: '1430',
  gender: 'female',
};

describe('마스크', () => {
  it('입력 중인 날짜도 자연스럽게 보여준다', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate('1998')).toBe('1998');
    expect(formatDate('19980')).toBe('1998.0');
    expect(formatDate('19980429')).toBe('1998.04.29');
    expect(formatTime('14')).toBe('14');
    expect(formatTime('143')).toBe('14:3');
    expect(formatTime('1430')).toBe('14:30');
  });

  it('숫자 외 문자는 버리고 최대 길이를 넘지 않는다', () => {
    expect(nextDigits('', '', '1998-04-29!', 8)).toBe('19980429');
    expect(nextDigits('19980429', '1998.04.29', '1998.04.290', 8)).toBe('19980429');
  });

  it('구분자만 지우는 백스페이스는 앞 숫자를 지운다', () => {
    // "1998.0" 에서 "0"을 지우면 "1998." → 숫자 "1998" (정상 삭제)
    expect(nextDigits('19980', '1998.0', '1998.', 8)).toBe('1998');
    // "14:3" 에서 ":"만 지우면 "143" → 숫자는 그대로라 마지막 숫자를 지운다
    expect(nextDigits('143', '14:3', '143', 4)).toBe('14');
  });
});

describe('isComplete', () => {
  it('필수 칸이 다 차야 true', () => {
    expect(isComplete(emptyForm)).toBe(false);
    expect(isComplete(filled)).toBe(true);
    expect(isComplete({ ...filled, birthTime: '' })).toBe(false);
    expect(isComplete({ ...filled, birthTime: '', timeUnknown: true })).toBe(true);
    expect(isComplete({ ...filled, nickname: '   ' })).toBe(false);
  });
});

describe('validate', () => {
  it('정상 입력 → 엔진 입력으로 변환', () => {
    const r = validate(filled, messages.ko, TODAY);
    expect(r).toEqual({
      ok: true,
      profile: {
        nickname: '먹물',
        birth: { year: 1998, month: 4, day: 29, hour: 14, minute: 30, isLunar: false, isLeapMonth: false, gender: 'female' },
      },
    });
  });

  it('시간 모름 → hour/minute null (엔진이 시주를 뺀다)', () => {
    const r = validate({ ...filled, birthTime: '', timeUnknown: true }, messages.ko, TODAY);
    expect(r.ok && r.profile.birth.hour).toBeNull();
    expect(r.ok && r.profile.birth.minute).toBeNull();
  });

  it('시간 모름이면 입력돼 있던 시간은 무시한다', () => {
    const r = validate({ ...filled, birthTime: '9999', timeUnknown: true }, messages.ko, TODAY);
    expect(r.ok).toBe(true);
  });

  it('닉네임: 공백만 / 10자 초과', () => {
    expect(validate({ ...filled, nickname: '  ' }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { nickname: expect.any(String) } });
    expect(validate({ ...filled, nickname: '가나다라마바사아자차카' }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { nickname: expect.stringContaining('10자') } });
    expect(validate({ ...filled, nickname: ' 먹물 ' }, messages.ko, TODAY)).toMatchObject({ ok: true, profile: { nickname: '먹물' } });
  });

  it('양력: 없는 날짜 / 윤년', () => {
    expect(validate({ ...filled, birthDate: '19990229' }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { birthDate: '없는 날짜예요' } });
    expect(validate({ ...filled, birthDate: '20000229' }, messages.ko, TODAY).ok).toBe(true);
    expect(validate({ ...filled, birthDate: '19981301' }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { birthDate: expect.stringContaining('월은') } });
  });

  it('범위: 1900년 이전, 미래', () => {
    expect(validate({ ...filled, birthDate: '18991231' }, messages.ko, TODAY).ok).toBe(false);
    expect(validate({ ...filled, birthDate: '20261215' }, messages.ko, TODAY).ok).toBe(true); // 오늘은 가능
    expect(validate({ ...filled, birthDate: '20261216' }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { birthDate: expect.stringContaining('미래') } });
  });

  it('음력: 윤달이 없는 해, 정상 윤달', () => {
    const lunar = { ...filled, calendar: 'lunar' as const };
    expect(validate({ ...lunar, birthDate: '20240401', isLeapMonth: true }, messages.ko, TODAY)).toMatchObject({
      ok: false,
      errors: { birthDate: '2024년에는 윤4월이 없어요' },
    });
    const r = validate({ ...lunar, birthDate: '20230210', isLeapMonth: true }, messages.ko, TODAY);
    expect(r).toMatchObject({ ok: true, profile: { birth: { year: 2023, month: 2, day: 10, isLunar: true, isLeapMonth: true } } });
  });

  it('양력이면 윤달 체크는 무시한다', () => {
    const r = validate({ ...filled, isLeapMonth: true }, messages.ko, TODAY);
    expect(r.ok && r.profile.birth.isLeapMonth).toBe(false);
  });

  it('시간: 범위 밖', () => {
    expect(validate({ ...filled, birthTime: '2400' }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { birthTime: expect.stringContaining('시는') } });
    expect(validate({ ...filled, birthTime: '1260' }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { birthTime: expect.stringContaining('분은') } });
    expect(validate({ ...filled, birthTime: '0000' }, messages.ko, TODAY).ok).toBe(true);
  });

  it('성별 미선택', () => {
    expect(validate({ ...filled, gender: null }, messages.ko, TODAY)).toMatchObject({ ok: false, errors: { gender: expect.any(String) } });
  });

  it('여러 칸이 틀리면 에러를 한 번에 모두 알려준다', () => {
    const r = validate({ ...emptyForm }, messages.ko, TODAY);
    expect(r.ok).toBe(false);
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['birthDate', 'birthTime', 'gender', 'nickname']);
  });
});

describe('formFromProfile / describeBirth', () => {
  it('폼 → 프로필 → 폼 왕복이 같다 (정보 수정하기)', () => {
    const r = validate(filled, messages.ko, TODAY);
    expect(r.ok && formFromProfile(r.profile)).toEqual(filled);
  });

  it('시간 모름 · 음력 윤달도 왕복', () => {
    const form: OnboardingForm = { ...filled, birthDate: '20230210', calendar: 'lunar', isLeapMonth: true, birthTime: '', timeUnknown: true };
    const r = validate(form, messages.ko, TODAY);
    expect(r.ok && formFromProfile(r.profile)).toEqual(form);
  });

  it('요약 문구', () => {
    const r = validate(filled, messages.ko, TODAY);
    expect(r.ok && describeBirth(r.profile, messages.ko)).toBe('1998.04.29 (양력) · 14:30 · 여성');
    const r2 = validate({ ...filled, birthDate: '20230210', calendar: 'lunar', isLeapMonth: true, timeUnknown: true }, messages.ko, TODAY);
    expect(r2.ok && describeBirth(r2.profile, messages.ko)).toBe('2023.02.10 (음력, 윤달) · 시간 모름 · 여성');
  });
});
