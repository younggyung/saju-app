import { describe, expect, it } from 'vitest';

import { wrapText } from './story';

const len = (s: string) => s.length;

describe('공유 이미지 줄바꿈', () => {
  it('띄어쓰기에서 끊는다', () => {
    expect(wrapText('걸어다니는 ATM × 주고받는 인연', 11, len)).toEqual(['걸어다니는 ATM ×', '주고받는 인연']);
  });
  it('한 줄에 들어가면 그대로', () => {
    expect(wrapText('짧은 칭호', 20, len)).toEqual(['짧은 칭호']);
  });
  it('띄어쓰기 없는 긴 단어는 글자 단위로 끊는다', () => {
    expect(wrapText('가나다라마바', 4, len)).toEqual(['가나다라', '마바']);
  });
});
