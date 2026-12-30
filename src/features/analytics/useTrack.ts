import { useEffect } from 'react';

import { useProfile } from '@/features/profile/ProfileContext';

import type { EventName, Events } from './events';
import { track } from './track';

type Plain = { [K in EventName]: Events[K] extends undefined ? K : never }[EventName];

/** 화면이 준비되면 "봤음"을 한 번 보낸다 */
export function useTrackView(name: Plain, ready: boolean) {
  useEffect(() => {
    if (ready) track(name);
  }, [name, ready]);
}

let visited = false;

/** 앱을 연 것을 한 번 보낸다. 저장소를 읽은 뒤라야 재방문인지 알 수 있다 */
export function VisitTracker() {
  const { hydrated, profile } = useProfile();
  const returning = profile !== null;
  useEffect(() => {
    if (!hydrated || visited) return;
    visited = true;
    track('visit', { returning });
  }, [hydrated, returning]);
  return null;
}
