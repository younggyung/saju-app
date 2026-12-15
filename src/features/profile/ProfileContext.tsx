import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { Profile } from '@/features/onboarding/form';

type ProfileState = {
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
};

const ProfileContext = createContext<ProfileState | null>(null);

/**
 * 온보딩에서 받은 출생 정보를 결과·운세 화면이 함께 쓴다.
 * 지금은 메모리에만 둔다 (새로고침하면 다시 입력). 저장은 설정 화면 작업 때 붙인다.
 */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const value = useMemo(() => ({ profile, setProfile }), [profile]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileState {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile은 ProfileProvider 안에서만 쓸 수 있어요');
  return ctx;
}
