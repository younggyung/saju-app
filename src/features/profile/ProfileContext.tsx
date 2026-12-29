import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Profile } from '@/features/onboarding/form';

import { revealRoot } from './firstPaint';
import { DEFAULT_SAVED, type Saved, type Settings } from './persist';
import { clearSaved, loadSaved, writeSaved } from './storage';

type ProfileState = {
  profile: Profile | null;
  settings: Settings;
  /**
   * 저장소를 다 읽었는지. false인 동안 화면은 "프로필 없음"으로 판단해 리다이렉트하면 안 된다
   * (저장된 프로필이 곧 들어올 수 있으므로)
   */
  hydrated: boolean;
  setProfile: (profile: Profile) => void;
  setAdult: (adult: boolean) => void;
  /** 내 정보 지우기: 프로필과 설정 모두 초기화 */
  reset: () => void;
};

const ProfileContext = createContext<ProfileState | null>(null);

/** 출생 정보 + 설정. 기기에 저장해 다시 열어도 유지된다 */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(DEFAULT_SAVED);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let alive = true;
    loadSaved().then((s) => {
      if (!alive) return;
      setSaved(s);
      setHydrated(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // 읽은 결과로 화면이 정해진 뒤에 연다 (웹 재방문자의 온보딩 깜빡임 방지)
  useEffect(() => {
    if (hydrated) revealRoot();
  }, [hydrated]);

  const value = useMemo<ProfileState>(() => {
    // 상태를 바꾸는 쪽에서 바로 저장한다 (불러오기 전 기본값으로 덮어쓰는 일이 없도록 effect로 저장하지 않음)
    const update = (next: Saved) => {
      setSaved(next);
      void writeSaved(next);
    };
    return {
      ...saved,
      hydrated,
      setProfile: (profile) => update({ ...saved, profile }),
      setAdult: (adult) => update({ ...saved, settings: { ...saved.settings, adult } }),
      reset: () => {
        setSaved(DEFAULT_SAVED);
        void clearSaved();
      },
    };
  }, [saved, hydrated]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile은 ProfileProvider 안에서만 쓸 수 있어요');
  return ctx;
}
