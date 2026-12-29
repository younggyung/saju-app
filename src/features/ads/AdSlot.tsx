import { useAdFree } from '@/features/purchases/PurchasesContext';

import { AdBanner } from './AdBanner';

/** 화면은 이걸 쓴다. 광고 제거를 샀거나 아직 확인 중이면 아무것도 띄우지 않는다 */
export function AdSlot() {
  return useAdFree() === false ? <AdBanner /> : null;
}
