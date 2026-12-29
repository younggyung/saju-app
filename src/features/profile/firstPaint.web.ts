import { STORAGE_KEY } from './persist';

/**
 * 첫 방문자에게는 JS를 기다리지 않고 온보딩을 바로 보여준다 (정적 HTML에 한국어 온보딩이 들어 있다).
 * 그대로 보여주면 안 되는 두 경우는 그리기 전에 실행되는 스크립트로 가려 두고, 앱이 준비되면(revealRoot) 연다.
 * - 저장된 프로필이 있는 재방문자: 온보딩이 잠깐 비쳤다 결과로 넘어간다
 * - 영어로 볼 사람: 한국어 화면이 잠깐 비쳤다 영어로 바뀐다. 언어 판정은 i18n/locale.ts의 localeFromTag와 같아야 한다
 */
export const PRERENDER_ONBOARDING: boolean = true;
export const COVER_CLASS = 'cover';

export const coverScript = `(function(){if(location.pathname!=='/')return;var s=null;try{s=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}))}catch(e){}var l=s&&s.settings&&s.settings.locale||(/^ko\\b/i.test((navigator.languages||[])[0]||navigator.language||'ko')?'ko':'en');if((s&&s.profile)||l!=='ko')document.documentElement.classList.add(${JSON.stringify(COVER_CLASS)})})()`;

export function revealRoot(): void {
  document.documentElement.classList.remove(COVER_CLASS);
}

export function setDocumentLocale(locale: string, title: string): void {
  document.documentElement.lang = locale;
  document.title = title;
}
