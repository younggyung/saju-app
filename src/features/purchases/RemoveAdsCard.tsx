import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button, Card, Text, space } from '@/design';
import { useI18n, type Messages } from '@/i18n';

import { useAdFree } from './PurchasesContext';
import { purchaseStore } from './store';
import type { Offer, PurchaseOutcome, RestoreOutcome } from './types';

type Notice = keyof Messages['purchase']['notice'];

/** 결과별 안내. 취소는 본인이 한 일이라 아무 말도 하지 않는다 */
const NOTICE: Record<PurchaseOutcome | RestoreOutcome, Notice | null> = {
  purchased: null,
  restored: null,
  cancelled: null,
  pending: 'pending',
  alreadyOwned: 'alreadyOwned',
  notActivated: 'notActivated',
  nothing: 'nothing',
  failed: 'failed',
};

/** 설정 화면의 "광고 제거" 카드: 구매 · 복원 · 구매 완료 */
export function RemoveAdsCard() {
  const { t } = useI18n();
  const adFree = useAdFree();
  // undefined: 불러오는 중, null: 살 수 있는 상품이 없음
  const [offer, setOffer] = useState<Offer | null | undefined>(undefined);
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const demo = purchaseStore.kind === 'demo';
  const buyLabel = demo ? t.purchase.buyDemo : offer?.price ? t.purchase.buy(offer.price) : t.purchase.name;

  useEffect(() => {
    let alive = true;
    purchaseStore.loadOffer().then((o) => {
      if (alive) setOffer(o);
    });
    return () => {
      alive = false;
    };
  }, []);

  const run = async (kind: 'buy' | 'restore') => {
    setBusy(kind);
    setNotice(null);
    const outcome = await (kind === 'buy' ? purchaseStore.purchase() : purchaseStore.restore());
    setNotice(NOTICE[outcome]);
    setBusy(null);
  };

  if (adFree) {
    return (
      <Card variant="outlined" padding="lg" style={styles.gap}>
        <Text variant="bodyStrong">{t.purchase.owned}</Text>
        <Text color="textSecondary">{t.purchase.ownedNote}</Text>
        {purchaseStore.undoDemo ? (
          <Button label={t.purchase.undoDemo} variant="ghost" size="md" onPress={purchaseStore.undoDemo} />
        ) : null}
      </Card>
    );
  }

  return (
    <Card variant="outlined" padding="lg" style={styles.gap}>
      <Text variant="bodyStrong">{t.purchase.name}</Text>
      <Text color="textSecondary">{t.purchase.description}</Text>
      {offer === null ? (
        <Text color="textMuted">{t.purchase.unavailable}</Text>
      ) : (
        <Button
          label={buyLabel}
          accessibilityLabel={buyLabel}
          size="md"
          loading={offer === undefined || adFree === null || busy === 'buy'}
          disabled={busy !== null}
          onPress={() => run('buy')}
        />
      )}
      {demo || offer === null ? null : (
        <Button
          label={t.purchase.restore}
          variant="ghost"
          size="md"
          loading={busy === 'restore'}
          disabled={busy !== null}
          onPress={() => run('restore')}
        />
      )}
      {notice ? (
        <Text color="textAccent" accessibilityLiveRegion="polite">
          {t.purchase.notice[notice]}
        </Text>
      ) : null}
      <Text variant="caption" color="textMuted">
        {demo ? t.purchase.demoNote : t.purchase.storeNote}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({ gap: { gap: space.md } });
