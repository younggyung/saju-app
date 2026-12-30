# 사주 앱 (사이드 프로젝트)

## 목적
React Native 채용 공고를 겨냥한 **포트폴리오용** 앱. 스토어 출시는 보류하고, **웹 데모 링크**(Expo web → Vercel)로 써볼 수 있게 한다.
공고에서 증명할 항목: RN+TS, Expo, 재사용·유지보수성, 복잡한 요구사항 구조화, 성능 개선(수치로), 디자인 시스템, i18n, 결제, 코드 리뷰 문화.

## 스택
Expo (최신 SDK, New Architecture), TypeScript strict, Expo Router, react-native-svg(육각형), Reanimated(애니메이션), Vitest(엔진 테스트), ESLint, GitHub Actions CI.

## 확정된 기획
- 타깃: 2030 사주 입문자. 본인 사주가 중심. 친구와는 육각형을 겹쳐 비교만 한다 (연애 궁합 점수·매칭 없음, docs/decisions/0015)
- 메인: 테마 6축 **육각형 그래프** — 멘탈력·인복·돈복·연애력·일잘러력·인싸력
- 보너스 카드: 변태력(19금, 성적 뉘앙스 드립 톤 유지, `adult` 플래그. 결과 화면에 덮인 "히든 카드"로 두고 성인 확인 후 뒤집어 공개), 역마력
- 점수: 테마별 원점수 → **전체 생일 시뮬레이션 기준 백분위** → 등급(S~D). 칭호는 **내 6축 중 상위 2개**의 칭호 조합
- 그래프 최소 표시값 20 (축이 찌그러지지 않게)
- 태어난 시간 모름: 시주 제외 계산 + "시간 입력 시 더 정확해요" 배지
- 출생 시각: 30분 보정(경도 127.5°) + 과거 서머타임, 23:30부터 다음 날. `pillars.ts` 한 곳에서 적용 (docs/decisions/0011)
- 오늘의 운세: MVP 포함. 오늘 일진 천간이 내 일간에게 어떤 십신인지로 선택
- 수익: 광고(AdMob 테스트 광고로 연동까지). 결제는 광고 제거 한 번 구매, RevenueCat 샌드박스로 구현까지. 웹은 결제 없는 데모 (docs/decisions/0013)
- 출시: 보류. 웹을 실제로 운영하며 유저 확보가 우선 (광고·결제는 그다음)

## 화면 (5개)
온보딩(닉네임·생년월일·시간(모름 가능)·성별·양/음력) → 로딩 → 결과(육각형 + 칭호 + 보너스 카드, 공유) → 테마 상세 → 설정(내 정보·삭제)
+ 오늘의 운세 (탭 또는 결과 화면 진입점)
+ 친구와 비교하기 `/match` (비교 링크로 주고받음. 서버 없음)

## 구조
- `content/saju-content.xlsx` — 콘텐츠 원본. **사용자가 직접 수정**한다. 시트: themes, grades, daily, match, weights, factors
- `scripts/build-content.mjs` — xlsx → `src/content/content.json` + 검증 (`npm run content`)
- `scripts/calibrate.ts` — 53만 건 시뮬레이션 → `src/content/calibration.json` (`npm run calibrate`, 가중치 수정 시 필수)
- `src/content/index.ts` — 앱은 콘텐츠를 여기서만 import. 화면에서는 `contentByLocale[locale]`
- `src/i18n/` — 화면 문구(`ko.ts` 원본, `en.ts`). 화면에 문구를 직접 쓰지 않고 `useI18n()`의 `t`로 읽는다. 운세 콘텐츠의 영어는 엑셀 `_en` 열 (docs/decisions/0012)
- `src/engine/` — UI와 분리된 순수 TS. `analyze(birth, content, calibration, { adult })`, `todayFortune(chart, content.daily)`
  - pillars.ts(manseryeok 어댑터) → factors.ts(요소 21종) → score.ts(가중치·백분위·칭호) / daily.ts
- `src/features/analytics/` — 익명 방문 통계(PostHog, 웹만). 이벤트는 `events.ts`에 적힌 것만. 닉네임·생년월일·결과는 넣지 않는다 (docs/decisions/0014)
- 콘텐츠 반영: 엑셀 수정 → `npm run content:all` → 웹 재배포 (네이티브는 `eas update`)

## 작업 규칙
- **디자인 시스템 먼저**: 토큰(color/typography/spacing/radius) + 공통 컴포넌트(Text, Button, Card, Badge). 화면은 이것만 조합
- 1인 작업이라 브랜치·PR 없이 `main`에 바로 커밋·push한다 (CI는 push마다 돈다). "왜 이렇게 했는지"는 커밋 메시지 본문과 `docs/decisions/`에 남긴다 (포트폴리오 케이스 스터디 재료). 예외적으로 PR을 쓸 때는 squash merge
- 의사결정은 `docs/decisions/` 에 짧게 기록 (예: 왜 Expo, 왜 백분위, 왜 엑셀 파이프라인)
- 성능 작업은 전/후 수치를 `docs/perf.md` 에 기록
- 웹 미지원 기능은 플랫폼 분기: 공유 카드 캡처(view-shot, 웹은 캔버스로 직접 그림), AdMob → `*.web.tsx` 로 대체 구현
- 엔진 수정 시 `npm test` 통과 필수

## 로드맵
1. 1~2주차 MVP: Expo 세팅, 디자인 시스템, 엔진 연결, 화면 5개, 오늘의 운세, 광고(테스트), CI
2. 3주차: 성능 측정·개선, 웹 데모 배포(Vercel)
3. 4~5주차: i18n(ko/en — 엑셀에 `_en` 열 추가), RevenueCat 샌드박스 결제

## 미결정
- npm `xlsx`(0.18)는 구버전 → SheetJS 공식 CDN 버전으로 교체 권장
