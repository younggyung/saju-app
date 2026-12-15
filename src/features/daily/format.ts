import type { MascotMood } from '@/design';
import type { TenGod } from '@/engine';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** "12월 15일 화요일" */
export function dateLabel(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${WEEKDAYS[date.getDay()]}요일`;
}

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

/** 오늘 기운이 나에게 어떤 관계인지 한 줄 풀이 (십신 입문자용) */
export const TEN_GOD_HINT: Record<TenGod, string> = {
  비견: '나와 똑같은 기운이라, 동료처럼 나란히 서는',
  겁재: '나와 닮았지만 결이 달라서, 경쟁심을 부르는',
  식신: '내가 자연스럽게 흘려보내는 기운이라, 여유와 먹을복이 생기는',
  상관: '내가 날카롭게 내뿜는 기운이라, 말과 표현이 세지는',
  편재: '내가 휘어잡는 기운이라, 활동적인 돈이 도는',
  정재: '내가 차곡차곡 다루는 기운이라, 꾸준한 돈이 쌓이는',
  편관: '나를 세게 누르는 기운이라, 압박과 도전이 오는',
  정관: '나를 반듯하게 다스리는 기운이라, 인정과 원칙이 따르는',
  편인: '나를 엉뚱하게 돕는 기운이라, 직감과 몰입이 살아나는',
  정인: '나를 포근하게 돕는 기운이라, 도움과 배움이 들어오는',
};
