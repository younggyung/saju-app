<p align="center">
  <img src="assets/mascot/default.webp" width="120" alt="먹물 정령" />
  <img src="assets/mascot/happy.webp" width="120" alt="기뻐하는 먹물 정령" />
  <img src="assets/mascot/surprised.webp" width="120" alt="놀란 먹물 정령" />
  <img src="assets/mascot/sleepy.webp" width="120" alt="졸린 먹물 정령" />
</p>

# 사주 육각형

> 내 사주를 6가지 테마 점수로 보여주는 2030 사주 입문자용 앱

생년월일시를 입력하면 사주 원국을 계산해 **멘탈력 · 인복 · 돈복 · 연애력 · 일잘러력 · 인싸력** 6축 육각형 그래프로 보여줍니다. 점수는 전체 생일 53만 건을 시뮬레이션해 만든 **백분위** 기준이라, "상위 몇 %"인지 바로 읽힙니다.

**👉 웹 데모: https://saju-app-rust.vercel.app** (모바일 브라우저 권장. 입력한 정보는 기기에만 저장돼요)

## 주요 기능

- **테마 육각형**: 6축 점수 → 백분위 → S~D 등급, 상위 2개 테마로 칭호 생성
- **보너스 카드**: 역마력, 변태력 (19금, 성인 확인 후 뒤집는 히든 카드)
- **오늘의 운세**: 오늘 일진이 내 일간에게 어떤 십신인지로 운세 선택
- **태어난 시간 몰라도 OK**: 시주를 제외하고 계산, 결과에 정확도 안내 배지 표시
- **결과 공유**: 인스타 스토리 크기 이미지로 공유·저장하고, 링크를 보내면 미리보기가 뜹니다
- **한국어 / 영어**: 기기 언어를 따르고 직접 바꿀 수도 있습니다. 운세 문구까지 영어로 새로 썼습니다
- **마스코트 "먹물 정령"**: 붓끝에서 떨어진 먹물 한 방울이 살아난 정령. Blender 스크립트로 렌더링한 3D 캐릭터가 화면마다 표정을 바꿔 안내합니다

## 기술 스택

| 영역 | 사용 |
|---|---|
| 앱 | Expo SDK 58 (New Architecture), React Native, Expo Router (typed routes) |
| 언어 | TypeScript strict |
| UI | react-native-svg (육각형 그래프), Reanimated |
| 엔진 | 순수 TypeScript, [manseryeok](https://www.npmjs.com/package/manseryeok) (만세력) |
| 품질 | Vitest, ESLint, GitHub Actions CI (타입체크 · 린트 · 테스트 · 웹 빌드) |
| 배포 | Expo web 정적 export → Vercel |

## 설계 포인트

**UI와 분리된 계산 엔진.** 사주 계산은 `src/engine`의 순수 TypeScript 함수로, React Native에 의존하지 않습니다. 그래서 웹과 네이티브가 같은 코드로 계산하고, 테스트도 시뮬레이터 없이 빠르게 돕니다.

```
출생정보 → 원국 계산 → 요소 21종 추출 → 테마별 가중합 → 백분위 → 등급 · 칭호
```

**코드와 분리된 콘텐츠.** 운세 문구와 가중치는 기획자가 직접 고칠 수 있도록 엑셀(`content/saju-content.xlsx`)로 관리합니다. 빌드 스크립트가 엑셀을 JSON으로 바꾸면서 스키마를 검증하고, 가중치가 바뀌면 백분위 컷을 다시 계산합니다.

```
엑셀 수정 → npm run content:all (검증 + 백분위 재계산) → 재배포
```

**왜 백분위인가.** 가중합 원점수는 테마마다 분포가 달라서 그대로 비교하면 의미가 없습니다. 1950~2010년의 모든 날짜 × 12시진 × 성별(약 53만 건) 분포로 컷 테이블을 만들어, 모든 테마를 같은 기준("상위 N%")으로 보여줍니다.

자세한 내용은 [docs/engine.md](docs/engine.md), 주요 의사결정은 [docs/decisions/](docs/decisions/)에 있습니다.

## 실행하기

Node.js 26 이상이 필요합니다.

```bash
npm install
npm run web        # 브라우저에서 실행
npm start          # Expo Go / 개발 빌드
```

| 명령 | 설명 |
|---|---|
| `npm test` | 엔진 테스트 |
| `npm run typecheck` | 타입 검사 |
| `npm run lint` | 린트 |
| `npm run build:web` | 웹 정적 빌드 (`dist/`) |
| `npm run content:all` | 엑셀 → 콘텐츠 JSON + 백분위 재계산 |
| `npm run mascot` | 마스코트 3D 렌더 (Blender 필요, 결과 이미지는 커밋되어 있음) |

## 프로젝트 구조

```
content/            콘텐츠 원본 (엑셀)
scripts/            콘텐츠 빌드 · 백분위 캘리브레이션 · 마스코트 렌더
src/app/            화면 (Expo Router)
src/design/         디자인 시스템 (토큰, 공통 컴포넌트, 마스코트)
src/engine/         사주 계산 엔진 (순수 TS, UI 의존 없음)
src/i18n/           화면 문구 (한국어 · 영어)
src/content/        빌드된 콘텐츠 JSON과 단일 진입점
docs/               엔진 문서, 의사결정 기록
```

## 로드맵

- [x] 사주 계산 엔진 · 콘텐츠 파이프라인
- [x] Expo 프로젝트 세팅, CI
- [x] 디자인 시스템 (토큰 + 공통 컴포넌트), 3D 마스코트
- [x] 화면 5개: 온보딩 → 로딩 → 결과 → 테마 상세 → 설정, 오늘의 운세, 광고(AdMob 테스트)
- [x] 웹 데모 배포 (Vercel)
- [x] 성능 측정 · 개선 ([docs/perf.md](docs/perf.md))
- [x] 다국어 (ko / en)
- [x] 인앱 결제 연동: 광고 제거 (RevenueCat)
- [ ] 샌드박스 결제 실기기 확인
