import { calculateFourPillars } from "manseryeok";
import type { BirthInput, Chart, EarthlyBranch, HeavenlyStem } from "./types";

/**
 * 출생 시각을 읽는 기준. 바꾸면 `npm run calibrate`도 다시 돌린다 — docs/decisions/0011-birth-time-policy.md
 * - 한반도 평균 경도(127.5°)로 약 30분을 뺀다. 과거 표준시·서머타임도 되돌린다
 * - 균시차(계절별 ±16분)는 쓰지 않는다. "30분을 뺀다"로 설명할 수 있게
 * - 보정한 시각이 자시(23시)에 들면 다음 날로 본다. 시계로는 보통 23:30부터
 */
const BIRTH_TIME_POLICY = {
  trueSolarTime: { longitude: 127.5, applyEquationOfTime: false, applyHistoricalDst: true },
  dayBoundary: "jasi",
} as const;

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
    ...BIRTH_TIME_POLICY,
  });
  return {
    pillars: { year: p.year, month: p.month, day: p.day, hour: hourKnown ? p.hour : null },
    gender: input.gender,
    hourKnown,
  };
}

/** 특정 날짜(기기 현지 날짜)의 일주 — 오늘의 운세용 */
export function dayPillarOf(date: Date): { heavenlyStem: HeavenlyStem; earthlyBranch: EarthlyBranch } {
  const { day } = calculateFourPillars({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: 12,
    minute: 0,
  });
  return { heavenlyStem: day.heavenlyStem, earthlyBranch: day.earthlyBranch };
}
