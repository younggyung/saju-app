import { useEffect, useRef, useState } from 'react';
import { Image, Modal, StyleSheet, View } from 'react-native';

import { Button, Text, color, radius, space } from '@/design';
import { inAppBrowser } from '@/features/analytics/events';
import { track } from '@/features/analytics/track';
import { useI18n, type Messages } from '@/i18n';

import type { ShareActionsProps } from './ShareActions';
import { drawStory } from './drawStory';
import { copyText, shareResult, siteUrl } from './webShare';
import { shareText } from './text';

type Notice = keyof Pick<Messages['result'], 'copied' | 'linkCopied' | 'shareUnavailable' | 'shareFailed'>;

/** 웹 공유: 이미지 공유 · 이미지 저장 · 링크 복사 */
export function ShareActions({ data }: ShareActionsProps) {
  const { t } = useI18n();
  const [busy, setBusy] = useState<'share' | 'save' | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const image = useRef<Promise<Blob | null> | null>(null);

  // 공유 창은 버튼을 누른 직후에만 열 수 있어서(특히 iOS) 이미지를 미리 그려 둔다
  useEffect(() => {
    image.current = drawStory(data, t, window.location.host).catch(() => null);
  }, [data, t]);

  const run = async (kind: 'share' | 'save', action: (blob: Blob | null) => Promise<Notice | null>) => {
    setBusy(kind);
    setNotice(null);
    try {
      setNotice(await action(await image.current));
    } catch {
      setNotice('shareFailed');
    }
    setBusy(null);
  };

  const onShare = () =>
    run('share', async (blob) => {
      const outcome = await shareResult(blob, shareText(data, t, siteUrl('share')));
      track('share', { outcome, image: blob !== null });
      return outcome === 'copied' ? 'copied' : outcome === 'unavailable' ? 'shareUnavailable' : null;
    });

  const onSave = () =>
    run('save', async (blob) => {
      if (!blob) return 'shareFailed';
      track('save_image');
      // 카톡·인스타 안에서 열린 브라우저는 다운로드가 막힌 경우가 많아, 길게 눌러 저장하게 크게 보여준다
      if (inAppBrowser(navigator.userAgent)) setPreview(await toDataUrl(blob));
      else download(blob);
      return null;
    });

  const onCopy = async () => {
    track('copy_link');
    setNotice((await copyText(siteUrl('link'))) ? 'linkCopied' : 'shareUnavailable');
  };

  return (
    <>
      <Button label={t.result.share} onPress={onShare} loading={busy === 'share'} disabled={busy !== null} fullWidth />
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button
            label={t.result.saveImage}
            variant="secondary"
            size="md"
            onPress={onSave}
            loading={busy === 'save'}
            disabled={busy !== null}
            fullWidth
          />
        </View>
        <View style={styles.flex}>
          <Button label={t.result.copyLink} variant="secondary" size="md" onPress={onCopy} fullWidth />
        </View>
      </View>
      {notice ? (
        <Text variant="caption" color="textSecondary" align="center" accessibilityLiveRegion="polite">
          {t.result[notice]}
        </Text>
      ) : null}

      <Modal visible={preview !== null} transparent onRequestClose={() => setPreview(null)}>
        <View style={styles.overlay}>
          <Text variant="bodyStrong" color="textInverse" align="center">
            {t.result.longPressToSave}
          </Text>
          {preview ? (
            <Image source={{ uri: preview }} style={styles.preview} resizeMode="contain" accessibilityLabel={t.result.imageAlt} />
          ) : null}
          <Button label={t.common.close} variant="secondary" onPress={() => setPreview(null)} fullWidth />
        </View>
      </Modal>
    </>
  );
}

function download(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'saju-hexagon.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
  overlay: { flex: 1, backgroundColor: color.primary, padding: space.xl, gap: space.lg, justifyContent: 'center' },
  preview: { flex: 1, borderRadius: radius.lg },
});
