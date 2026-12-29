# 엔진 & 콘텐츠 파이프라인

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

반영: 위 명령 후 웹은 재배포, 네이티브는 `eas update` (스토어 심사 없이 반영)

## 파일

- `content/saju-content.xlsx` — 원본 (여기만 수정)
- `src/content/index.ts` — 앱은 여기서만 콘텐츠를 import. 영어는 엑셀 `_en` 열 (비면 한국어)
- `src/engine/index.ts` — `analyze(birth, content, calibration, { adult })` 하나로 결과 생성
- `src/engine/daily.ts` — `todayFortune(chart, content.daily)`

## 메모

- 시간 모름: `hour: null` → 시주 제외 계산, 결과의 `hourKnown: false`로 배지 표시
- 출생 시각 기준은 `pillars.ts`의 `BIRTH_TIME_POLICY` 한 곳: 30분 보정 + 과거 서머타임, 23:30부터 다음 날 ([0011](decisions/0011-birth-time-policy.md)). 바꾸면 `npm run calibrate`
- npm의 `xlsx`(0.18)는 구버전 — SheetJS 공식 CDN 버전으로 교체 권장. 이 버전은 `&#129504;`처럼 숫자로 적힌 이모지를 깨뜨린다(🧠 → 易). 엑셀 앱으로 저장하면 괜찮고, openpyxl 같은 스크립트로 저장할 때만 조심
