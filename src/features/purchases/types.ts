export type Offer = {
  /** 스토어가 준 현지 통화 가격("₩3,300"). 화면에서 직접 만들지 않는다. 웹 데모는 null */
  price: string | null;
};

export type PurchaseOutcome =
  | 'purchased'
  | 'cancelled'
  /** 보호자 승인, 편의점 결제처럼 나중에 끝나는 결제 */
  | 'pending'
  | 'alreadyOwned'
  /** 결제는 됐는데 권한이 켜지지 않음. "실패"라고 하면 다시 결제하게 되므로 구분한다 */
  | 'notActivated'
  | 'failed';

export type RestoreOutcome = 'restored' | 'nothing' | 'failed';

/** 화면이 아는 결제 창구. 네이티브는 RevenueCat(store.ts), 웹은 돈이 오가지 않는 데모(store.web.ts) */
export type PurchaseStore = {
  kind: 'store' | 'demo';
  /** 지금 상태를 한 번 알리고, 바뀔 때마다 다시 알린다. 돌려준 함수를 부르면 멈춘다 */
  watch: (onChange: (adFree: boolean) => void) => () => void;
  /** 살 수 있는 상품이 없으면 null */
  loadOffer: () => Promise<Offer | null>;
  purchase: () => Promise<PurchaseOutcome>;
  restore: () => Promise<RestoreOutcome>;
  /** 웹 데모에서만: 구매 전으로 되돌리기 */
  undoDemo?: () => void;
};
