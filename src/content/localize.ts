import type { DailyContent, MatchContent, ThemeContent } from '../engine';
import type { Locale } from '../i18n/locale';

export type Content = { version: string; themes: ThemeContent[]; daily: DailyContent[]; factors: string[]; match: MatchContent[] };

/**
 * 엑셀의 `이름_en` 열을 `이름` 자리에 올린다. 비어 있으면 한국어를 그대로 쓴다.
 * 엔진은 언어를 모른 채 항상 name·title 같은 기본 칸만 읽는다.
 */
export function localizeContent(content: Content, locale: Locale): Content {
  if (locale === 'ko') return content;
  const suffix = `_${locale}`;
  const localize = <T extends object>(row: T): T => {
    const out = { ...row } as Record<string, unknown>;
    for (const [key, value] of Object.entries(row)) {
      if (key.endsWith(suffix) && value) out[key.slice(0, -suffix.length)] = value;
    }
    return out as T;
  };
  return {
    ...content,
    themes: content.themes.map((t) => localize({ ...t, grades: t.grades.map(localize) })),
    daily: content.daily.map(localize),
    match: content.match.map(localize),
  };
}
