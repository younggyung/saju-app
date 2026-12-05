import { calculateFourPillars } from "manseryeok";
import type { BirthInput, Chart, HeavenlyStem } from "./types";

/** 출생 정보 → 원국. 시간을 모르면 정오로 계산한 뒤 시주를 버린다 (연·월·일주는 시간과 무관) */
export function toChart(input: BirthInput): Chart {
  const hourKnown = input.hour !== null;
  const p = calculateFourPillars({
    year: input.year,
    month: input.month,
    day: input.day,
    hour: input.hour ?? 12,
    minute: input.minute ?? 0,
    isLunar: input.isLunar,
    isLeapMonth: input.isLeapMonth,
    // 진태양시·자시 관법은 정책이 정해지면 여기서 일괄 적용
  });
  return {
    pillars: { year: p.year, month: p.month, day: p.day, hour: hourKnown ? p.hour : null },
    gender: input.gender,
    hourKnown,
  };
}

/** 특정 날짜의 일간 (오늘의 운세용) */
export function dayStemOf(date: Date): HeavenlyStem {
  return calculateFourPillars({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: 12,
    minute: 0,
  }).day.heavenlyStem;
}
