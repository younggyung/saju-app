/**
 * 기기에 저장하는 앱 상태의 형식과 검증. 순수 함수라 테스트한다 (실제 읽고 쓰기는 storage.ts).
 * 저장된 값이 깨졌거나 예전/모르는 형식이면 앱이 죽지 않고 기본값으로 시작한다.
 */
import type { Profile } from '@/features/onboarding/form';
import { isLocale, type Locale } from '@/i18n/locale';

export type Settings = {
  /** 19금 모드: 변태력 카드 노출 */
  adult: boolean;
  /** 직접 고른 언어. null이면 기기 언어를 따른다 */
  locale: Locale | null;
};

export type Saved = { profile: Profile | null; settings: Settings };

export const STORAGE_KEY = 'saju-app:v1';
const VERSION = 1;

export const DEFAULT_SAVED: Saved = { profile: null, settings: { adult: false, locale: null } };

export function serialize(saved: Saved): string {
  return JSON.stringify({ v: VERSION, ...saved });
}

export function parseSaved(raw: string | null): Saved {
  if (!raw) return DEFAULT_SAVED;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return DEFAULT_SAVED;
  }
  if (!isRecord(data) || data.v !== VERSION) return DEFAULT_SAVED;

  const settings = isRecord(data.settings) ? data.settings : {};
  return {
    profile: isProfile(data.profile) ? data.profile : null,
    settings: { adult: settings.adult === true, locale: isLocale(settings.locale) ? settings.locale : null },
  };
}

export function isProfile(x: unknown): x is Profile {
  if (!isRecord(x) || typeof x.nickname !== 'string' || !x.nickname.trim() || !isRecord(x.birth)) return false;
  const b = x.birth;
  const int = (v: unknown) => typeof v === 'number' && Number.isInteger(v);
  const optBool = (v: unknown) => v === undefined || typeof v === 'boolean';
  return (
    int(b.year) &&
    int(b.month) &&
    int(b.day) &&
    (b.hour === null || int(b.hour)) &&
    (b.minute === null || int(b.minute)) &&
    (b.gender === 'male' || b.gender === 'female') &&
    optBool(b.isLunar) &&
    optBool(b.isLeapMonth)
  );
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
