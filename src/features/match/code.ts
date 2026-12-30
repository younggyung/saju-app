/**
 * 비교 링크에 담는 내용: 닉네임과 6축 점수뿐이다. 생년월일은 넣지 않는다.
 * 주소의 # 뒤에 붙여서 서버(접속 기록)에도 남지 않는다.
 */
import { NICKNAME_MAX } from '@/features/onboarding/form';

export type Friend = { nickname: string; /** 6축 백분위. 화면의 축 순서와 같다 */ scores: number[] };

const VERSION = 1;
const AXES = 6;

export function encodeFriend({ nickname, scores }: Friend): string {
  const bytes = new TextEncoder().encode(JSON.stringify([VERSION, nickname, ...scores]));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** 잘렸거나 손댄 링크면 null */
export function decodeFriend(code: string | null | undefined): Friend | null {
  if (!code) return null;
  try {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const data: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
    if (!Array.isArray(data) || data[0] !== VERSION || typeof data[1] !== 'string') return null;
    const nickname = data[1].trim();
    const scores: unknown[] = data.slice(2);
    if (!nickname || nickname.length > NICKNAME_MAX || scores.length !== AXES) return null;
    if (!scores.every((s): s is number => Number.isInteger(s) && (s as number) >= 0 && (s as number) <= 100)) return null;
    return { nickname, scores };
  } catch {
    return null;
  }
}

/** 닉네임이 같으면 문장에서 누구 얘긴지 알 수 없어 표시를 붙인다 */
export function displayNames(me: string, friend: string, suffix: string): { me: string; friend: string } {
  return { me, friend: me === friend ? `${friend}${suffix}` : friend };
}
