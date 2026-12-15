import type { ThemeResult } from '@/engine';

export type ShareData = {
  nickname: string;
  /** 메인 칭호 (상위 2테마 칭호 조합) */
  title: string;
  top: readonly ThemeResult[];
};

/** 공유 문구. 이미지 공유가 안 되는 곳(웹, 공유 시트 미지원)에서 쓰고, 이미지 공유 때도 함께 보낸다 */
export function shareText({ nickname, title, top }: ShareData, url?: string): string {
  const lines = [
    `🖌️ ${nickname}님의 사주 육각형`,
    `「${title}」`,
    top.map((r) => `${r.theme.emoji} ${r.theme.name} ${r.grade.grade}`).join(' · '),
  ];
  if (url) lines.push('', `나도 해보기 → ${url}`);
  return lines.join('\n');
}
