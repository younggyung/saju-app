import type { Factors } from "./types";

/** content.json 의 테마 (build-content 스크립트 출력 형태) */
export interface ThemeContent {
  theme_id: string;
  name: string;
  emoji: string;
  group: "main" | "bonus";
  adult: boolean;
  order: number;
  grades: { grade: string; min_score: number; max_score: number; title: string; oneliner: string; description: string }[];
  weights: Record<string, number>;
}

/** calibrate 스크립트 출력: 테마별 원점수 분위 컷 (index = 백분위 0~100) */
export type Calibration = Record<string, number[]>;

export interface ThemeResult {
  theme: ThemeContent;
  raw: number;
  /** 0~100. 상위 10% = 90 이상 */
  percentile: number;
  /** 그래프에 그릴 값. 축이 0이어도 육각형이 찌그러지지 않게 바닥값 적용 */
  display: number;
  grade: ThemeContent["grades"][number];
}

export const DISPLAY_FLOOR = 20;

/** 백분위 → 그래프 값 (바닥값 적용) */
export const toDisplay = (percentile: number) => DISPLAY_FLOOR + (percentile * (100 - DISPLAY_FLOOR)) / 100;

export const rawScore = (f: Factors, weights: Record<string, number>) =>
  Object.entries(weights).reduce((sum, [k, w]) => sum + (f[k as keyof Factors] ?? 0) * w, 0);

/** 원점수 → 백분위. cuts[p] = p 백분위의 원점수 (오름차순) */
export function toPercentile(raw: number, cuts: number[]): number {
  // raw 이하인 컷 개수 기준. 동점이 많은 구간은 중간값으로
  let lo = 0, hi = 0;
  for (let p = 0; p < cuts.length; p++) {
    if (cuts[p] < raw) lo = p + 1;
    if (cuts[p] <= raw) hi = p + 1;
  }
  const mid = (lo + hi) / 2;
  return Math.max(0, Math.min(100, Math.round((mid / cuts.length) * 100)));
}

export function scoreThemes(f: Factors, themes: ThemeContent[], cal: Calibration): ThemeResult[] {
  return themes.map((theme) => {
    const raw = rawScore(f, theme.weights);
    const cuts = cal[theme.theme_id];
    if (!cuts) throw new Error(`calibration 없음: ${theme.theme_id} (npm run calibrate 필요)`);
    const percentile = toPercentile(raw, cuts);
    const grade = theme.grades.find((g) => percentile >= g.min_score && percentile <= g.max_score)!;
    return {
      theme, raw, percentile, grade,
      display: toDisplay(percentile),
    };
  });
}

/** 메인 칭호: 내 main 축 중 상위 2개의 칭호 조합 (개인 내 순위) */
export function mainTitle(results: ThemeResult[]): { top: ThemeResult[]; label: string } {
  const top = results
    .filter((r) => r.theme.group === "main")
    .sort((a, b) => b.percentile - a.percentile || a.theme.order - b.theme.order)
    .slice(0, 2);
  return { top, label: top.map((r) => r.grade.title).join(" × ") };
}
