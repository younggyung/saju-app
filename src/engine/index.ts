import { extractFactors } from "./factors";
import { toChart } from "./pillars";
import { mainTitle, scoreThemes, type Calibration, type ThemeContent } from "./score";
import type { BirthInput } from "./types";

export * from "./types";
export { toChart } from "./pillars";
export { extractFactors } from "./factors";
export * from "./score";
export * from "./daily";
export * from "./match";

/** 앱에서 부르는 진입점: 출생 정보 → 테마 결과 + 메인 칭호 */
export function analyze(
  input: BirthInput,
  content: { themes: ThemeContent[] },
  cal: Calibration,
  opts: { adult: boolean } = { adult: false },
) {
  const chart = toChart(input);
  const factors = extractFactors(chart);
  const themes = content.themes.filter((t) => opts.adult || !t.adult);
  const results = scoreThemes(factors, themes, cal);
  return {
    chart,
    factors,
    main: results.filter((r) => r.theme.group === "main"),
    bonus: results.filter((r) => r.theme.group === "bonus"),
    title: mainTitle(results),
    hourKnown: chart.hourKnown, // false면 "시간 입력 시 더 정확해요" 배지
  };
}
