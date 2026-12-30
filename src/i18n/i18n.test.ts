import { describe, expect, it } from 'vitest';

import { content, contentByLocale } from '@/content';
import { localizeContent } from '@/content/localize';
import { coverScript } from '@/features/profile/firstPaint.web';

import { localeFromTag, messages } from './index';

const HANGUL = /[가-힣]/;

describe('localeFromTag', () => {
  it('한국어만 ko, 나머지는 en, 모르면 ko', () => {
    expect(['ko', 'ko-KR', 'KO-kr'].map(localeFromTag)).toEqual(['ko', 'ko', 'ko']);
    expect(['en-US', 'ja-JP', 'kok-IN'].map(localeFromTag)).toEqual(['en', 'en', 'en']);
    expect(localeFromTag(undefined)).toBe('ko');
  });

  it('첫 페인트 전 스크립트의 판정이 앱과 같다', () => {
    const covered = (lang: string, saved: object | null) => {
      let added = false;
      const run = new Function('location', 'localStorage', 'navigator', 'document', coverScript);
      run(
        { pathname: '/' },
        { getItem: () => (saved ? JSON.stringify(saved) : null) },
        { languages: [lang] },
        { documentElement: { classList: { add: () => (added = true) } } },
      );
      return added;
    };
    for (const lang of ['ko', 'ko-KR', 'en-US', 'ja-JP', 'kok-IN']) {
      expect(covered(lang, null)).toBe(localeFromTag(lang) !== 'ko');
    }
    expect(covered('en-US', { settings: { locale: 'ko' } })).toBe(false);
    expect(covered('ko-KR', { settings: { locale: 'en' } })).toBe(true);
    expect(covered('ko-KR', { profile: {} })).toBe(true);
  });
});

describe('영어 문구', () => {
  it('화면 문구에 한국어가 남아 있지 않다', () => {
    const left: string[] = [];
    const walk = (x: unknown, path: string) => {
      if (typeof x === 'string' && HANGUL.test(x)) left.push(path);
      else if (x && typeof x === 'object') Object.entries(x).forEach(([k, v]) => walk(v, `${path}.${k}`));
    };
    walk(messages.en, 'en');
    // 언어 선택 칸은 양쪽 언어로 적는다
    expect(left).toEqual(['en.settings.language']);
  });

  it('날짜 · 일진 · 십신 설명', () => {
    const { common, today } = messages.en;
    expect(common.date(new Date(2026, 11, 15))).toBe('Tue, Dec 15');
    expect(messages.ko.common.date(new Date(2026, 11, 15))).toBe('12월 15일 화요일');
    expect(today.dayPillar({ heavenlyStem: '계', earthlyBranch: '해' })).toBe('Gyehae day (癸亥)');
    for (const d of content.daily) {
      expect(today.whyStart('갑', '계', d.ten_god) + today.tenGod(d.ten_god)).not.toMatch(HANGUL);
      expect(today.whyStart('갑', '계', d.ten_god)).toContain('Yang Wood (甲)');
      expect(messages.ko.today.whyStart('갑', '계', d.ten_god)).not.toContain('undefined');
    }
  });
});

describe('엑셀 콘텐츠의 언어', () => {
  it('영어 콘텐츠가 모두 채워져 있다', () => {
    const { themes, daily } = contentByLocale.en;
    for (const t of themes) {
      expect(t.name).not.toMatch(HANGUL);
      for (const g of t.grades) expect(`${g.title}${g.oneliner}${g.description}`).not.toMatch(HANGUL);
    }
    for (const m of contentByLocale.en.match) expect(Object.entries(m).filter(([k]) => !k.endsWith('_en')).map(([, v]) => v).join('')).not.toMatch(HANGUL);
    for (const d of daily) expect(`${d.keyword}${d.total}${d.money}${d.love}${d.work}`).not.toMatch(HANGUL);
  });

  it('비어 있는 칸은 한국어로 보여주고, 점수 구간·가중치·십신은 그대로', () => {
    const [theme] = content.themes;
    const partial = { ...content, themes: [{ ...theme, name_en: null }] };
    const [out] = localizeContent(partial, 'en').themes;
    expect(out.name).toBe(theme.name);
    expect(out.weights).toEqual(theme.weights);
    expect(out.grades.map((g) => [g.grade, g.min_score, g.max_score])).toEqual(theme.grades.map((g) => [g.grade, g.min_score, g.max_score]));
    expect(contentByLocale.en.daily.map((d) => d.ten_god)).toEqual(content.daily.map((d) => d.ten_god));
  });
});
