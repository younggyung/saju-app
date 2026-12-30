import { describe, expect, it } from 'vitest';

import { decodeFriend, displayNames, encodeFriend } from './code';

const raw = (x: unknown) => Buffer.from(JSON.stringify(x)).toString('base64url');

describe('비교 링크', () => {
  it('한글·이모지 닉네임과 점수가 그대로 돌아온다', () => {
    const friend = { nickname: '먹물🖌️', scores: [0, 100, 45, 7, 88, 20] };
    const code = encodeFriend(friend);
    expect(code).toMatch(/^[\w-]+$/);
    expect(decodeFriend(code)).toEqual(friend);
  });

  it('잘렸거나 손댄 링크는 null', () => {
    const code = encodeFriend({ nickname: '먹물이', scores: [1, 2, 3, 4, 5, 6] });
    for (const bad of [undefined, '', 'x', '%%%', code.slice(0, -5), raw({}), raw([2, 'a', 1, 2, 3, 4, 5, 6]), raw([1, 'a', 1, 2, 3]), raw([1, 'a', 1, 2, 3, 4, 5, 101]), raw([1, 'a', 1, 2, 3, 4, 5, '6']), raw([1, ' ', 1, 2, 3, 4, 5, 6]), raw([1, 'a'.repeat(99), 1, 2, 3, 4, 5, 6])]) {
      expect(decodeFriend(bad)).toBeNull();
    }
  });

  it('닉네임이 같을 때만 친구 표시를 붙인다', () => {
    expect(displayNames('가', '나', '(친구)')).toEqual({ me: '가', friend: '나' });
    expect(displayNames('가', '가', '(친구)')).toEqual({ me: '가', friend: '가(친구)' });
  });
});
