export const LOCALES = ['ko', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** 정적 HTML과 언어를 알기 전 화면의 언어 */
export const DEFAULT_LOCALE: Locale = 'ko';

export const isLocale = (x: unknown): x is Locale => LOCALES.includes(x as Locale);

/** 기기 언어 태그("ko-KR") → 앱 언어. 한국어가 아니면 모두 영어로 */
export function localeFromTag(tag: string | undefined): Locale {
  if (!tag) return DEFAULT_LOCALE;
  return /^ko\b/i.test(tag) ? 'ko' : 'en';
}
