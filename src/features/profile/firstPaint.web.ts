import { STORAGE_KEY } from './persist';

/**
 * 첫 방문자에게는 JS를 기다리지 않고 온보딩을 바로 보여준다 (정적 HTML에 온보딩이 들어 있다).
 * 대신 저장된 프로필이 있는 재방문자에겐 온보딩이 잠깐 비쳤다 사라지는 깜빡임이 생기므로,
 * 그리기 전에 실행되는 스크립트로 화면을 가려 두고 앱이 저장소를 읽은 뒤(revealRoot) 연다.
 */
export const PRERENDER_ONBOARDING: boolean = true;
export const RETURNING_CLASS = 'returning';

export const returningScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}));if(location.pathname==='/'&&s&&s.profile)document.documentElement.classList.add(${JSON.stringify(RETURNING_CLASS)})}catch(e){}`;

export function revealRoot(): void {
  document.documentElement.classList.remove(RETURNING_CLASS);
}
