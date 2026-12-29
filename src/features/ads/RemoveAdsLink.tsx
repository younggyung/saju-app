import { useRouter } from 'expo-router';

import { Button } from '@/design';
import { useI18n } from '@/i18n';

/** 광고 바로 아래에서 구매 카드(설정)로 보낸다 */
export function RemoveAdsLink() {
  const router = useRouter();
  const { t } = useI18n();
  return <Button label={t.ad.remove} variant="ghost" size="md" onPress={() => router.push('/settings')} />;
}
