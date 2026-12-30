import { useState, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

import { Button, Text } from '@/design';
import { useI18n } from '@/i18n';

import { appUrl, shareResult } from './shareResult';
import type { StoryData } from './story';
import { shareText } from './text';

export type ShareActionsProps = { cardRef: RefObject<ComponentRef<typeof View> | null>; data: StoryData };

/** 결과 카드 아래 공유 버튼. 네이티브는 화면의 카드를 그대로 캡처해 보낸다. 웹은 ShareActions.web.tsx */
export function ShareActions({ cardRef, data }: ShareActionsProps) {
  const { t } = useI18n();
  const [sharing, setSharing] = useState(false);
  const [failed, setFailed] = useState(false);

  const onShare = async () => {
    setSharing(true);
    setFailed(false);
    try {
      await shareResult(cardRef, shareText(data, t, appUrl()), t.share.dialogTitle);
    } catch {
      setFailed(true);
    }
    setSharing(false);
  };

  return (
    <>
      <Button label={t.result.share} onPress={onShare} loading={sharing} fullWidth />
      {failed ? (
        <Text variant="caption" color="textSecondary" align="center" accessibilityLiveRegion="polite">
          {t.result.shareFailed}
        </Text>
      ) : null}
    </>
  );
}
