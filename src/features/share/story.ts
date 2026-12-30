import type { ThemeResult } from '@/engine';

/** 공유 이미지에 들어가는 내용. 생년월일은 넣지 않는다 */
export type StoryData = {
  nickname: string;
  /** 메인 칭호 (상위 2테마 칭호 조합) */
  title: string;
  top: readonly ThemeResult[];
  /** main 6축 (그래프 순서) */
  main: readonly ThemeResult[];
};

/** 폭에 맞게 줄을 나눈다. 띄어쓰기에서 끊고, 한 단어가 한 줄보다 길면 글자 단위로 끊는다 */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const joined = line ? `${line} ${word}` : word;
    if (measure(joined) <= maxWidth) {
      line = joined;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const ch of word) {
      if (line && measure(line + ch) > maxWidth) {
        lines.push(line);
        line = '';
      }
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}
