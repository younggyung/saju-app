# 0001. Expo + Expo Router, 웹 데모는 정적 export

- 날짜: 2026-12-05
- 상태: 채택

## 맥락

포트폴리오용 앱이라 스토어 출시 없이 **링크 하나로 바로 써볼 수 있어야** 한다. 동시에 RN 네이티브 앱으로서의 구조(라우팅, 플랫폼 분기, OTA 업데이트)도 보여줘야 한다.

## 결정

- **Expo (SDK 58, New Architecture) + Expo Router**: 네이티브·웹을 한 코드베이스로. 파일 기반 라우팅과 typed routes로 화면 5개 구조를 단순하게 유지
- **웹은 `web.output: "static"`**: `expo export`로 라우트별 HTML을 미리 만든다. 서버 런타임이 필요 없어 Vercel에 정적 호스팅으로 올릴 수 있다 (템플릿 기본값인 `server`는 서버 함수가 필요)
- **엔진은 `src/engine`의 순수 TS로 유지**: UI·플랫폼과 분리해 Vitest로 빠르게 테스트하고, 웹/네이티브가 같은 계산을 쓴다
- **TypeScript는 Expo 권장 버전(6.x)**: `npx expo install`이 SDK와 맞춰주는 버전을 따른다. 엔진만 쓰던 시절의 TS 7보다 툴체인 호환을 우선

## 결과

- 웹 미지원 기능(공유 카드 캡처, AdMob)은 `*.web.tsx`로 대체 구현이 필요하다
- 웹 빌드는 CI에서 매 PR마다 확인한다 (`npm run build:web`)
