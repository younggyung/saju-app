/**
 * 웹 전용 처리의 네이티브 자리 채움. 네이티브는 저장소를 읽는 동안 스플래시가 덮고 있어 할 일이 없다.
 * 웹 구현과 설명은 firstPaint.web.ts
 */
export const PRERENDER_ONBOARDING: boolean = false;
export const COVER_CLASS = 'cover';
export const coverScript = '';
export function revealRoot(): void {}
export function setDocumentLocale(_locale: string, _title: string): void {}
