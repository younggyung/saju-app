import { useMemo } from 'react';

import { calibration, content } from '@/content';
import { analyze } from '@/engine';
import { useProfile } from '@/features/profile/ProfileContext';

export type Analysis = NonNullable<ReturnType<typeof useAnalysis>>;

/**
 * 프로필 → 분석 결과. 결과·테마 상세 화면이 같은 계산을 쓴다.
 * 프로필이 없으면 null (화면은 온보딩으로 돌려보낸다).
 */
export function useAnalysis() {
  const { profile } = useProfile();
  return useMemo(() => {
    if (!profile) return null;
    const result = analyze(profile.birth, content, calibration);
    const main = [...result.main].sort((a, b) => a.theme.order - b.theme.order);
    return { profile, ...result, main };
  }, [profile]);
}
