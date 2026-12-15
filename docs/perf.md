# 성능 기록

측정 조건: Lighthouse 12 (Node API), 모바일 기본 프리셋(느린 4G·CPU 4배 감속 시뮬레이션), headless Edge, 배포 주소(Vercel). **3회 측정 중앙값**. 측정 스크립트는 저장소 밖(로컬)에서 돌렸다.

## 기준선 — 2026-12-15, 커밋 `1ba92ef` (첫 배포)

대상: `/` (온보딩, 첫 방문)

| 지표 | 값 | 비고 |
|---|---|---|
| Performance | 59 (55 / 61 / 59) | |
| FCP | 4.5 s | |
| LCP | 4.5 s | LCP 요소 = 마스코트 이미지 |
| TBT | 540 ms (900 / 460 / 540) | |
| CLS | 0 | |
| Speed Index | 4.5 s | |
| 전송량 | 513 KB | JS 490 KB (entry 290 + common 196), 이미지 12 KB |
| JS 실행(bootup) | 2.6 s | 메인 스레드 4.1 s |
| Accessibility | 89 | radio/checkbox에 `aria-checked` 없음, 문서 제목 없음 |
| SEO | 82 | 제목·meta description 없음, `lang="en"` |

### 진단

- **정적 HTML이 비어 있다**: 온보딩은 저장소 읽기(`hydrated`) 전엔 빈 `View`를 그린다. 정적 렌더 시점엔 항상 읽기 전이라 HTML에 내용이 없고, JS 490 KB를 받고 실행한 뒤에야 첫 화면이 나온다 → FCP = LCP = JS 완료 시점
- 사용하지 않는 JS 약 199 KB (모든 화면 코드가 첫 번들에 포함)
- LCP 이미지(마스코트) 사전 로드 없음, 표시 크기보다 큰 원본

## 개선

(다음 작업에서 전/후 수치 추가)
