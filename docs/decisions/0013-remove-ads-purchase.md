# 0013. 결제: 광고 제거 한 번 구매 (RevenueCat)

- 날짜: 2026-12-29
- 상태: 채택 (실제 테스트 결제는 아직 확인 전)

## 맥락

2차 목표가 "RevenueCat 샌드박스로 결제 구현까지"다. 스토어 출시는 보류라 상품은 단순해야 하고, 포트폴리오로 보는 사람은 대부분 웹 데모로 접한다.

## 결정

- **상품은 광고 제거 하나, 한 번 구매.** 광고가 이미 있어([0008](0008-ads.md)) 산 효과가 바로 보이고, 새 콘텐츠를 계속 만들어야 하는 구독과 달리 유지 부담이 없다
- **화면은 `PurchaseStore` 인터페이스만 안다.** `store.ts`(RevenueCat) / `store.web.ts`(데모)로 갈라, 웹 번들에 결제 SDK가 들어가지 않는다
- **웹 데모는 결제를 흉내만 낸다.** 결제되지 않는다고 카드에 적고, 구매를 되돌리는 버튼을 둔다
- **가격은 스토어가 준 문자열을 그대로 쓴다.** 나라마다 통화와 가격이 다르다
- **`react-native-purchases`는 12가 아니라 11.** 12는 iOS에서 Swift Package Manager로만 설치되는데, 함께 쓰는 AdMob 라이브러리는 CocoaPods만 지원한다
- **Test Store 키는 개발 빌드에서만 쓴다**(`pickApiKey`). 배포 빌드에 들어가면 가짜 결제로 살 수 있다. 키가 없으면 결제를 끄고 "지금은 구매할 수 없어요"를 보여준다
- **살 것은 Lifetime 패키지로만 찾는다.** 대시보드에 구독이 추가돼도 잘못 팔지 않는다
- **결제됐는데 권한이 켜지지 않은 경우를 실패와 구분한다.** "실패"라고 하면 다시 결제하게 된다
- **확인 중에는 광고를 띄우지 않는다.** 산 사람에게 광고가 비치는 것보다 낫다
- **"내 정보 지우기"는 구매를 지우지 않는다.** 구매 기록은 스토어에 있다
- **안드로이드 `launchMode`를 `singleTop`으로**(`plugins/withSingleTopLaunch.js`). 기본값 `singleTask`는 결제 중 은행 앱에 다녀오면 결제가 취소될 수 있다

## 테스트 결제 해보기

1. RevenueCat에서 프로젝트를 만들고 **Test Store**에 한 번 구매 상품을 추가한다
2. Entitlement `ad_free`를 만들어 상품을 연결한다
3. Offering을 만들어 **Lifetime** 패키지에 상품을 넣고, 현재(current) offering으로 지정한다
4. `.env.example`을 `.env.local`로 복사하고 `EXPO_PUBLIC_REVENUECAT_TEST_KEY`에 Test Store 키를 넣는다
5. 개발 빌드로 실행한다: `npx expo run:ios` / `npx expo run:android` 또는 `eas build --profile development`. 처음에 앱 식별자(예: `com.이름.saju`)를 정해야 한다

## 확인한 것 / 못 한 것

- 확인: 규칙과 RevenueCat 호출부(가짜 SDK) 단위 테스트, 웹 구매 흐름, 안드로이드·iOS JS 번들 빌드, `singleTop` 적용
- 못 함: 네이티브 빌드, 실제 Test Store·스토어 샌드박스 결제
