# 사주 앱 — 엔진 & 콘텐츠

Expo 프로젝트를 만든 뒤 `src/engine`, `src/content`, `scripts`, `content` 폴더를 그대로 옮기면 돼요.

## 흐름
```
출생정보 → toChart(원국) → extractFactors(요소 21종) → rawScore(가중치 합) → toPercentile(컷 테이블) → 등급·칭호
```

## 명령어
| 명령 | 언제 |
|---|---|
| `npm run content` | 엑셀 텍스트를 고쳤을 때 (xlsx → content.json + 검증) |
| `npm run calibrate` | **가중치를 고쳤을 때** (전체 생일 53만 건 시뮬레이션 → calibration.json, 약 6초) |
| `npm run content:all` | 둘 다 |
| `npm test` | 엔진 테스트 |

반영: 위 명령 후 `eas update` → 스토어 심사 없이 앱에 반영

## 파일
- `content/saju-content.xlsx` — 원본 (여기만 수정)
- `src/content/index.ts` — 앱은 여기서만 콘텐츠를 import
- `src/engine/index.ts` — `analyze(birth, content, calibration, { adult })` 하나로 결과 생성
- `src/engine/daily.ts` — `todayFortune(chart, content.daily)`

## 메모
- 시간 모름: `hour: null` → 시주 제외 계산, 결과의 `hourKnown: false`로 배지 표시
- 진태양시·자시 관법은 `pillars.ts` 한 곳에서 정책 적용 (현재 미적용, 라이브러리 기본값)
- npm의 `xlsx`(0.18)는 구버전 — 실제 프로젝트에선 SheetJS 공식 CDN 버전 권장
