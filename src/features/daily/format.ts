import type { MascotMood } from '@/design';

/** 기기 현지 날짜 키 "2026-12-15" — 자정이 지나 운세가 바뀌었는지 비교할 때 쓴다 */
export function dateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

/** 운 점수(엑셀 luck_score, 50~90대) → 마스코트 표정 */
export function moodForLuck(score: number): MascotMood {
  if (score >= 80) return 'happy';
  if (score >= 65) return 'default';
  if (score >= 55) return 'surprised';
  return 'sleepy';
}
