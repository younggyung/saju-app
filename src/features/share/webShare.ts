import type { ShareOutcome } from './shareResult';

/** 공유 문구와 이미지에 쓰는 주소. ref로 공유를 보고 온 사람을 센다 */
export const siteUrl = (ref: 'share' | 'link') => `${window.location.origin}/?ref=${ref}`;

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * 웹 공유. 1) 이미지 + 문구 (모바일 브라우저) → 2) 문구 공유 → 3) 클립보드 복사 → 4) 안 되면 unavailable
 */
export async function shareResult(image: Blob | null, text: string): Promise<ShareOutcome> {
  if (typeof navigator.share === 'function') {
    const files = image ? [new File([image], 'saju-hexagon.png', { type: 'image/png' })] : [];
    const canSendImage = files.length > 0 && typeof navigator.canShare === 'function' && navigator.canShare({ files });
    try {
      await navigator.share(canSendImage ? { files, text } : { text });
      return 'shared';
    } catch (e) {
      // 사용자가 공유 창을 닫은 경우. 그 외 오류는 클립보드로 넘어간다
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  return (await copyText(text)) ? 'copied' : 'unavailable';
}
