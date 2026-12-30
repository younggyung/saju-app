import { capturePayload, inAppBrowser, visitSource, type EventName, type TrackArgs } from './events';

const KEY = process.env.EXPO_PUBLIC_POSTHOG_KEY;
const HOST = process.env.EXPO_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';
const VISITOR = 'saju-app:visitor';
const EXCLUDED = 'saju-app:no-stats';
const SOURCE = 'saju-app:source';

/** 키가 없거나 개발 서버면 꺼진다 */
export const analyticsEnabled: boolean = !!KEY && !__DEV__;

let memoryId: string | null = null;
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;

/** 재방문을 세기 위한 무작위 번호. 저장이 막힌 브라우저에선 이번 방문 동안만 쓴다 */
function visitorId(): string {
  try {
    const saved = localStorage.getItem(VISITOR);
    if (saved) return saved;
    memoryId ??= newId();
    localStorage.setItem(VISITOR, memoryId);
  } catch {
    memoryId ??= newId();
  }
  return memoryId;
}

/** 새로고침해도 처음 들어온 경로를 유지한다 (탭을 닫으면 사라진다) */
function source(): string {
  const now = () =>
    visitSource({
      search: location.search,
      referrer: document.referrer,
      host: location.host,
      userAgent: navigator.userAgent,
    });
  try {
    const saved = sessionStorage.getItem(SOURCE);
    if (saved) return saved;
    const s = now();
    sessionStorage.setItem(SOURCE, s);
    return s;
  } catch {
    return now();
  }
}

/** 추적 거부를 켠 브라우저, 그리고 ?nostats 로 들어온 적 있는 브라우저(만든 사람 본인)는 세지 않는다 */
function excluded(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl || nav.doNotTrack === '1') return true;
  try {
    if (new URLSearchParams(location.search).has('nostats')) localStorage.setItem(EXCLUDED, '1');
    return localStorage.getItem(EXCLUDED) === '1';
  } catch {
    return false;
  }
}

/** 통계 한 건 보내기. 실패해도 앱은 모른 척한다 */
export function track<K extends EventName>(...[event, props]: TrackArgs<K>): void {
  if (!KEY || !analyticsEnabled || excluded()) return;
  const body = capturePayload(KEY, visitorId(), event, {
    ...props,
    source: source(),
    in_app: inAppBrowser(navigator.userAgent),
    lang: document.documentElement.lang,
  });
  // keepalive: 화면을 떠나는 중에도 전송이 끊기지 않게
  fetch(`${HOST}/i/v0/e/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {});
}

/** "내 정보 지우기"에서 방문자 번호도 지운다 */
export function forgetVisitor(): void {
  memoryId = null;
  try {
    localStorage.removeItem(VISITOR);
  } catch {
    // 저장된 것도 없다
  }
}
