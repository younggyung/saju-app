import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { en } from './en';
import { ko, type Messages } from './ko';
import { DEFAULT_LOCALE, type Locale } from './locale';

export * from './locale';
export type { Messages };

export const messages: Record<Locale, Messages> = { ko, en };

/** 언어 이름은 어느 언어 화면에서든 그 언어로 쓴다 */
export const LOCALE_OPTIONS = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
] as const satisfies readonly { value: Locale; label: string }[];

const I18nContext = createContext<{ locale: Locale; t: Messages }>({
  locale: DEFAULT_LOCALE,
  t: messages[DEFAULT_LOCALE],
});

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(() => ({ locale, t: messages[locale] }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** 화면 문구는 이걸로 읽는다: const { t } = useI18n() */
export const useI18n = () => useContext(I18nContext);
