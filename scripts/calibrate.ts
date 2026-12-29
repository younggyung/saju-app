// 전체 생일을 시뮬레이션해서 테마별 원점수 백분위 컷 테이블을 만든다.
// 사용: npx tsx scripts/calibrate.ts  (가중치를 바꿀 때마다 다시 실행)
import fs from "node:fs";
import { extractFactors } from "../src/engine/factors";
import { toChart } from "../src/engine/pillars";
import { rawScore, type ThemeContent } from "../src/engine/score";
import type { BirthInput } from "../src/engine/types";

const content = JSON.parse(fs.readFileSync("src/content/content.json", "utf8")) as { themes: ThemeContent[] };
const OUT = "src/content/calibration.json";
const FROM = 1950, TO = 2010;
const HOURS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]; // 12시진 대표 시각 (30분 보정 뒤 각 시진의 한가운데)
const DAY_STEP = Number(process.env.DAY_STEP ?? 1); // 빠른 테스트용: DAY_STEP=7

const scores: Record<string, number[]> = Object.fromEntries(content.themes.map((t) => [t.theme_id, []]));
const t0 = Date.now();
let n = 0;

for (let d = new Date(FROM, 0, 1); d.getFullYear() <= TO; d.setDate(d.getDate() + DAY_STEP)) {
  for (const hour of HOURS) {
    for (const gender of ["male", "female"] as const) {
      const input: BirthInput = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour, minute: 30, gender };
      const f = extractFactors(toChart(input));
      for (const t of content.themes) scores[t.theme_id].push(rawScore(f, t.weights));
      n++;
    }
  }
}

// cuts[p] = (p+0.5)% 지점의 원점수 → 100개
const cal = Object.fromEntries(
  Object.entries(scores).map(([id, xs]) => {
    xs.sort((a, b) => a - b);
    return [id, Array.from({ length: 100 }, (_, p) => +xs[Math.floor(((p + 0.5) / 100) * xs.length)].toFixed(3))];
  }),
);
fs.writeFileSync(OUT, JSON.stringify(cal));
console.log(`✅ ${OUT} — 표본 ${n.toLocaleString()}개, ${((Date.now() - t0) / 1000).toFixed(1)}초`);

// 분포 점검: 원점수가 몇 가지 값밖에 없으면 등급이 뭉쳐요 → 가중치 조정 신호
for (const [id, xs] of Object.entries(scores)) {
  const distinct = new Set(xs).size;
  const warn = distinct < 15 ? "  ⚠️ 값 종류가 적어 등급이 뭉칠 수 있어요" : "";
  console.log(`  ${id.padEnd(8)} 원점수 범위 ${xs[0]} ~ ${xs[xs.length - 1]}, 서로 다른 값 ${distinct}개${warn}`);
}
