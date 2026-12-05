import { getTenGod } from "manseryeok";
import { dayStemOf } from "./pillars";
import type { Chart, TenGod } from "./types";

/** content.json 의 daily 항목 (엑셀 daily 시트) */
export interface DailyContent {
  ten_god: TenGod;
  keyword: string;
  total: string;
  money: string;
  love: string;
  work: string;
  luck_score: number;
}

/** 오늘 일진의 천간이 내 일간에게 어떤 십신인지로 오늘의 운세를 고른다 */
export function todayFortune(chart: Chart, daily: DailyContent[], date = new Date()) {
  const tenGod = getTenGod(chart.pillars.day.heavenlyStem, dayStemOf(date));
  const item = daily.find((d) => d.ten_god === tenGod);
  if (!item) throw new Error(`daily 콘텐츠 없음: ${tenGod}`);
  return { tenGod, ...item };
}
