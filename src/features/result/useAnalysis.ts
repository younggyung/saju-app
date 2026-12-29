import { useMemo } from 'react';

import { calibration, contentByLocale } from '@/content';
import { analyze } from '@/engine';
import { useI18n, type Locale } from '@/i18n';
import { useProfile } from '@/features/profile/ProfileContext';

export type Analysis = ReturnType<typeof analyzeProfile>;

type State = { status: 'loading' } | { status: 'empty' } | { status: 'ready'; analysis: Analysis };

/**
 * 프로필 + 설정 → 분석 결과. 결과·테마 상세 화면이 같은 계산을 쓴다.
 * loading(저장소 읽는 중)과 empty(프로필 없음)를 구분해서, 읽기 전에 온보딩으로 튕기지 않게 한다.
 */
export function useAnalysis(): State {
  const { profile, settings, hydrated } = useProfile();
  const { locale } = useI18n();
  return useMemo(() => {
    if (!hydrated) return { status: 'loading' };
    if (!profile) return { status: 'empty' };
    return { status: 'ready', analysis: analyzeProfile(profile, settings.adult, locale) };
  }, [profile, settings.adult, hydrated, locale]);
}

function analyzeProfile(profile: NonNullable<ReturnType<typeof useProfile>['profile']>, adult: boolean, locale: Locale) {
  const result = analyze(profile.birth, contentByLocale[locale], calibration, { adult });
  const main = [...result.main].sort((a, b) => a.theme.order - b.theme.order);
  return { profile, ...result, main };
}
