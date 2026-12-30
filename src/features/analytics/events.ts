/**
 * 방문 통계 이벤트. 여기 적힌 것만 보낼 수 있다.
 * 닉네임·생년월일·사주 결과는 어떤 이벤트에도 넣지 않는다.
 */
export type Events = {
  /** 앱을 엶. returning: 이미 사주를 본 사람 */
  visit: { returning: boolean };
  onboarding_submit: undefined;
  result_view: undefined;
  share: { outcome: string; image: boolean };
  save_image: undefined;
  copy_link: undefined;
  theme_view: { theme: string };
  today_view: undefined;
  hidden_open: undefined;
  /** 비교 링크를 보냄 */
  match_invite: { outcome: string };
  /** 받은 비교 링크를 엶. has_profile: 이미 내 사주를 본 사람 */
  match_open: { has_profile: boolean };
  /** 겹친 그래프까지 봄 */
  match_view: undefined;
};

export type EventName = keyof Events;
/** 속성이 있는 이벤트만 두 번째 인자를 받는다 */
export type TrackArgs<K extends EventName> = Events[K] extends undefined ? [name: K] : [name: K, props: Events[K]];

const IN_APP: [RegExp, string][] = [
  [/KAKAOTALK/i, 'kakaotalk'],
  [/Instagram/i, 'instagram'],
  [/Barcelona/i, 'threads'],
  [/FBAN|FBAV/i, 'facebook'],
  [/NAVER\(inapp/i, 'naver'],
  [/\bLine\//i, 'line'],
];

/** 앱 안에서 열린 브라우저면 그 앱 이름. 이런 브라우저는 파일 저장이 막힌 경우가 많다 */
export function inAppBrowser(userAgent: string): string | null {
  return IN_APP.find(([re]) => re.test(userAgent))?.[1] ?? null;
}

type Visit = { search: string; referrer: string; host: string; userAgent: string };

/** 어디서 왔는지: 링크의 ?ref= → 앱 내 브라우저 → 이전 사이트 → direct */
export function visitSource({ search, referrer, host, userAgent }: Visit): string {
  const params = new URLSearchParams(search);
  const ref = (params.get('ref') ?? params.get('utm_source') ?? '').replace(/[^\w.-]/g, '').slice(0, 40);
  if (ref) return ref;
  const app = inAppBrowser(userAgent);
  if (app) return app;
  try {
    const from = new URL(referrer).host;
    if (from && from !== host) return from;
  } catch {
    // 이전 사이트 없음
  }
  return 'direct';
}

/** PostHog 수집 API 본문. 프로필을 만들지 않는 익명 이벤트로 보낸다 */
export function capturePayload(apiKey: string, visitorId: string, event: EventName, props: Record<string, unknown>) {
  return {
    api_key: apiKey,
    event,
    distinct_id: visitorId,
    properties: { ...props, $process_person_profile: false },
  };
}
