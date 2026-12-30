import { useState } from 'react';

import { Button, Text } from '@/design';
import { track } from '@/features/analytics/track';
import type { ShareOutcome } from '@/features/share/shareResult';
import { useI18n } from '@/i18n';

import { encodeFriend, type Friend } from './code';
import { canInvite, sendInvite } from './sendInvite';

/** 내 비교 링크를 보내는 버튼 */
export function InviteButton({ me, label }: { me: Friend; label: string }) {
  const { t } = useI18n();
  const [outcome, setOutcome] = useState<ShareOutcome | 'failed' | null>(null);
  if (!canInvite) return null;

  const onPress = async () => {
    setOutcome(null);
    try {
      const result = await sendInvite(encodeFriend(me), (url) => t.match.inviteText(me.nickname, url));
      track('match_invite', { outcome: result });
      setOutcome(result);
    } catch {
      setOutcome('failed');
    }
  };

  const notice =
    outcome === 'copied'
      ? t.match.copied
      : outcome === 'unavailable'
        ? t.result.shareUnavailable
        : outcome === 'failed'
          ? t.result.shareFailed
          : null;

  return (
    <>
      <Button label={label} onPress={onPress} fullWidth />
      {notice ? (
        <Text variant="caption" color="textSecondary" align="center" accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}
      <Text variant="caption" color="textMuted" align="center">
        {t.match.privacy}
      </Text>
    </>
  );
}
