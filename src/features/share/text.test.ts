import { describe, expect, it } from 'vitest';

import type { ThemeResult } from '@/engine';
import { messages } from '@/i18n';

import { shareText } from './text';

const theme = (emoji: string, name: string, grade: string) =>
  ({ theme: { emoji, name }, grade: { grade } }) as unknown as ThemeResult;

const data = {
  nickname: '먹물이',
  title: '걸어다니는 ATM × 주고받는 인연',
  top: [theme('💰', '돈복', 'S'), theme('🤝', '인복', 'B')],
};

describe('shareText', () => {
  it('닉네임 · 칭호 · 상위 테마를 담는다', () => {
    expect(shareText(data, messages.ko)).toBe(
      ['🖌️ 먹물이님의 사주 육각형', '「걸어다니는 ATM × 주고받는 인연」', '💰 돈복 S · 🤝 인복 B'].join('\n'),
    );
  });

  it('링크가 있으면 빈 줄 뒤에 붙인다', () => {
    expect(shareText(data, messages.ko, 'https://example.com').split('\n').slice(-2)).toEqual(['', '나도 해보기 → https://example.com']);
  });
});
