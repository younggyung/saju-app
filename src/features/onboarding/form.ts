/**
 * 온보딩 입력 → 엔진 입력(BirthInput) 변환과 검증. UI와 분리된 순수 함수라 Vitest로 테스트한다.
 *
 * 날짜·시간은 숫자만 저장하고(예: "19980429", "1430"), 화면에는 마스크를 씌워 보여준다
 * ("1998.04.29", "14:30"). 네이티브·웹 모두 같은 TextInput 하나로 동작하게 하려는 선택.
 */
import { isValidSolarDate, lunarToSolar } from 'manseryeok';

import type { BirthInput, Gender } from '@/engine';

export type CalendarType = 'solar' | 'lunar';

export type OnboardingForm = {
  nickname: string;
  /** 숫자만, 최대 8자리 (YYYYMMDD) */
  birthDate: string;
  calendar: CalendarType;
  isLeapMonth: boolean;
  /** 숫자만, 최대 4자리 (HHMM, 24시간제) */
  birthTime: string;
  timeUnknown: boolean;
  gender: Gender | null;
};

export type FormField = 'nickname' | 'birthDate' | 'birthTime' | 'gender';
export type FormErrors = Partial<Record<FormField, string>>;

export type Profile = { nickname: string; birth: BirthInput };

export const NICKNAME_MAX = 10;
export const MIN_YEAR = 1900;

export const emptyForm: OnboardingForm = {
  nickname: '',
  birthDate: '',
  calendar: 'solar',
  isLeapMonth: false,
  birthTime: '',
  timeUnknown: false,
  gender: null,
};

// ---------- 마스크 ----------

export const DATE_DIGITS = 8;
export const TIME_DIGITS = 4;

/** "19980429" → "1998.04.29" (입력 중에도 자연스럽게: "1998" → "1998", "19980" → "1998.0") */
export function formatDate(digits: string): string {
  const y = digits.slice(0, 4);
  const m = digits.slice(4, 6);
  const d = digits.slice(6, 8);
  return [y, m, d].filter(Boolean).join('.');
}

/** "1430" → "14:30" */
export function formatTime(digits: string): string {
  const h = digits.slice(0, 2);
  const m = digits.slice(2, 4);
  return m ? `${h}:${m}` : h;
}

/**
 * 마스크된 입력창의 새 텍스트 → 저장할 숫자열.
 * 구분자(. :)만 지우는 백스페이스는 숫자가 그대로라 다시 구분자가 붙어 "안 지워지는" 문제가 생긴다.
 * 텍스트가 짧아졌는데 숫자가 같으면 마지막 숫자를 하나 지운 것으로 본다.
 */
export function nextDigits(prevDigits: string, prevText: string, nextText: string, max: number): string {
  let digits = nextText.replace(/\D/g, '').slice(0, max);
  if (nextText.length < prevText.length && digits === prevDigits) digits = digits.slice(0, -1);
  return digits;
}

// ---------- 검증 ----------

export function isComplete(form: OnboardingForm): boolean {
  return (
    form.nickname.trim().length > 0 &&
    form.birthDate.length === DATE_DIGITS &&
    (form.timeUnknown || form.birthTime.length === TIME_DIGITS) &&
    form.gender !== null
  );
}

type Result = { ok: true; profile: Profile } | { ok: false; errors: FormErrors };

export function validate(form: OnboardingForm, today: Date = new Date()): Result {
  const errors: FormErrors = {};

  const nickname = form.nickname.trim();
  if (!nickname) errors.nickname = '닉네임을 입력해 주세요';
  else if ([...nickname].length > NICKNAME_MAX) errors.nickname = `닉네임은 ${NICKNAME_MAX}자까지 쓸 수 있어요`;

  const date = parseDate(form, today);
  if ('error' in date) errors.birthDate = date.error;

  let hour: number | null = null;
  let minute: number | null = null;
  if (!form.timeUnknown) {
    const time = parseTime(form.birthTime);
    if ('error' in time) errors.birthTime = time.error;
    else ({ hour, minute } = time);
  }

  if (!form.gender) errors.gender = '성별을 골라 주세요';

  if (Object.keys(errors).length > 0 || 'error' in date || !form.gender) return { ok: false, errors };

  return {
    ok: true,
    profile: {
      nickname,
      birth: {
        ...date,
        hour,
        minute,
        isLunar: form.calendar === 'lunar',
        isLeapMonth: form.calendar === 'lunar' && form.isLeapMonth,
        gender: form.gender,
      },
    },
  };
}

function parseDate(form: OnboardingForm, today: Date): { year: number; month: number; day: number } | { error: string } {
  if (form.birthDate.length !== DATE_DIGITS) return { error: '생년월일 8자리를 입력해 주세요 (예: 1998.04.29)' };

  const year = Number(form.birthDate.slice(0, 4));
  const month = Number(form.birthDate.slice(4, 6));
  const day = Number(form.birthDate.slice(6, 8));

  if (year < MIN_YEAR) return { error: `${MIN_YEAR}년 이후 날짜만 볼 수 있어요` };
  if (month < 1 || month > 12) return { error: '월은 01~12 사이로 입력해 주세요' };

  // 미래 날짜 검사는 양력 기준이라 음력은 변환 후 비교
  let solar = { year, month, day };
  if (form.calendar === 'lunar') {
    try {
      solar = lunarToSolar(year, month, day, form.isLeapMonth);
    } catch {
      return { error: form.isLeapMonth ? `${year}년에는 윤${month}월이 없어요` : '없는 음력 날짜예요' };
    }
  } else if (!isValidSolarDate(year, month, day)) {
    return { error: '없는 날짜예요' };
  }

  const birth = new Date(solar.year, solar.month - 1, solar.day);
  const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (birth > endOfToday) return { error: '미래 날짜는 입력할 수 없어요' };

  return { year, month, day };
}

function parseTime(digits: string): { hour: number; minute: number } | { error: string } {
  if (digits.length !== TIME_DIGITS) return { error: '시간 4자리를 입력해 주세요 (예: 14:30)' };
  const hour = Number(digits.slice(0, 2));
  const minute = Number(digits.slice(2, 4));
  if (hour > 23) return { error: '시는 00~23 사이로 입력해 주세요' };
  if (minute > 59) return { error: '분은 00~59 사이로 입력해 주세요' };
  return { hour, minute };
}

// ---------- 저장된 프로필 ↔ 폼 ----------

const pad2 = (n: number) => String(n).padStart(2, '0');

/** "정보 수정하기": 저장된 프로필로 입력 칸을 다시 채운다 */
export function formFromProfile({ nickname, birth }: Profile): OnboardingForm {
  const timeUnknown = birth.hour === null;
  return {
    nickname,
    birthDate: `${birth.year}${pad2(birth.month)}${pad2(birth.day)}`,
    calendar: birth.isLunar ? 'lunar' : 'solar',
    isLeapMonth: !!birth.isLunar && !!birth.isLeapMonth,
    birthTime: timeUnknown ? '' : `${pad2(birth.hour!)}${pad2(birth.minute ?? 0)}`,
    timeUnknown,
    gender: birth.gender,
  };
}

/** 설정 화면 요약: "1998.04.29 (양력) · 07:30 · 남성" */
export function describeBirth({ birth }: Profile): string {
  const date = `${birth.year}.${pad2(birth.month)}.${pad2(birth.day)}`;
  const cal = birth.isLunar ? (birth.isLeapMonth ? '음력, 윤달' : '음력') : '양력';
  const time = birth.hour === null ? '시간 모름' : `${pad2(birth.hour)}:${pad2(birth.minute ?? 0)}`;
  const gender = birth.gender === 'male' ? '남성' : '여성';
  return `${date} (${cal}) · ${time} · ${gender}`;
}
