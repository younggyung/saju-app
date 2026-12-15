import { EARTHLY_BRANCHES, EARTHLY_BRANCHES_HANJA, HEAVENLY_STEMS, HEAVENLY_STEMS_HANJA, getHeavenlyStemElement, getTenGod } from "manseryeok";
import { dayPillarOf } from "./pillars";
import type { Chart, EarthlyBranch, HeavenlyStem, TenGod } from "./types";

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

/** 천간 표기: "계수(癸水)" — 화면에서 "내 일간은 ~" 설명에 쓴다 */
export function stemLabel(stem: HeavenlyStem): string {
  const hanja = HEAVENLY_STEMS_HANJA[HEAVENLY_STEMS.indexOf(stem)];
  const element = getHeavenlyStemElement(stem);
  const elementHanja = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" }[element];
  return `${stem}${element}(${hanja}${elementHanja})`;
}

/** 일진 표기: "계해일(癸亥日)" */
export function dayPillarLabel(p: { heavenlyStem: HeavenlyStem; earthlyBranch: EarthlyBranch }): string {
  const s = HEAVENLY_STEMS_HANJA[HEAVENLY_STEMS.indexOf(p.heavenlyStem)];
  const b = EARTHLY_BRANCHES_HANJA[EARTHLY_BRANCHES.indexOf(p.earthlyBranch)];
  return `${p.heavenlyStem}${p.earthlyBranch}일(${s}${b}日)`;
}

/** 오늘 일진의 천간이 내 일간에게 어떤 십신인지로 오늘의 운세를 고른다 */
export function todayFortune(chart: Chart, daily: DailyContent[], date = new Date()) {
  const myStem = chart.pillars.day.heavenlyStem;
  const dayPillar = dayPillarOf(date);
  const tenGod = getTenGod(myStem, dayPillar.heavenlyStem);
  const item = daily.find((d) => d.ten_god === tenGod);
  if (!item) throw new Error(`daily 콘텐츠 없음: ${tenGod}`);
  return { tenGod, myStem, dayPillar, ...item };
}

export type TodayFortune = ReturnType<typeof todayFortune>;
