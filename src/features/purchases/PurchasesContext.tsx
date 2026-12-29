import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { purchaseStore } from './store';

/** null: 아직 확인 중. 산 사람에게 광고가 잠깐 비치지 않게 이때도 광고를 띄우지 않는다 */
type AdFree = boolean | null;

const AdFreeContext = createContext<AdFree>(null);

export function PurchasesProvider({ children }: { children: ReactNode }) {
  const [adFree, setAdFree] = useState<AdFree>(null);
  useEffect(() => purchaseStore.watch(setAdFree), []);
  return <AdFreeContext.Provider value={adFree}>{children}</AdFreeContext.Provider>;
}

/** 광고 제거를 샀는지 */
export const useAdFree = (): AdFree => useContext(AdFreeContext);
